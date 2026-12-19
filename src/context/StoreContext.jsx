import { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { seedFirestore } from '../lib/firestoreSeed';
import { INITIAL_SETTINGS, INITIAL_WEBSITE_CONTENT } from '../data/mockOrders';

const DEFAULT_UPI_SETTINGS = {
  enabled: true,
  merchantName: 'KNOTÉ Studio',
  upiId: 'knote.studio@okicici',
  qrCodeUrl: '',
  instructions:
    'Send the exact order total using any UPI app (GPay, PhonePe, Paytm). Enter your 12-digit UTR / Reference ID and upload the payment screenshot below.',
  updatedAt: '',
  updatedBy: '',
};

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [upiSettings, setUpiSettings] = useState(DEFAULT_UPI_SETTINGS);
  const [customOrders, setCustomOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [websiteContent, setWebsiteContentState] = useState(INITIAL_WEBSITE_CONTENT);
  const [settings, setSettingsState] = useState(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);

  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleFirebaseError = (err, fallbackMsg) => {
    console.error(fallbackMsg, err);
    addToast(`${fallbackMsg}: ${err?.code || err?.message || 'Check Firestore rules'}`, 'info');
  };

  // Subscribe purely to Firestore collections
  useEffect(() => {
    seedFirestore(false).catch((err) => {
      console.warn('Firestore auto-seed skipped:', err?.message);
    });

    const subscribeCol = (colName, setter, sortFn) =>
      onSnapshot(
        collection(db, colName),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setter(sortFn ? sortFn(items) : items);
          setLoading(false);
        },
        (err) => {
          console.warn(`Firestore listener (${colName}):`, err?.message);
          setLoading(false);
        }
      );

    const unsubs = [
      subscribeCol('products', setProducts),
      subscribeCol('categories', setCategories),
      subscribeCol('orders', setOrders, (items) =>
        [...items].sort((a, b) => (b.orderDate || '').localeCompare(a.orderDate || ''))
      ),
      subscribeCol('payments', setPayments, (items) =>
        [...items].sort((a, b) =>
          (b.screenshotUploadedAt || '').localeCompare(a.screenshotUploadedAt || '')
        )
      ),
      onSnapshot(
        doc(db, 'paymentSettings', 'upi'),
        (snap) => {
          if (snap.exists()) setUpiSettings({ ...DEFAULT_UPI_SETTINGS, ...snap.data() });
        },
        (err) => console.warn('Firestore listener (paymentSettings):', err?.message)
      ),
      subscribeCol('payments', setPayments, (items) =>
        [...items].sort((a, b) =>
          (b.screenshotUploadedAt || '').localeCompare(a.screenshotUploadedAt || '')
        )
      ),
      subscribeCol('customOrders', setCustomOrders, (items) =>
        [...items].sort((a, b) => (b.requestDate || '').localeCompare(a.requestDate || ''))
      ),
      subscribeCol('customers', setCustomers),
      subscribeCol('reviews', setReviews),
      subscribeCol('discounts', setDiscounts),
      subscribeCol('inventoryHistory', setInventoryHistory, (items) =>
        [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      ),
      onSnapshot(
        doc(db, 'websiteContent', 'main'),
        (snap) => {
          if (snap.exists()) setWebsiteContentState(snap.data());
        },
        (err) => console.warn('Firestore listener (websiteContent):', err?.message)
      ),
      onSnapshot(
        doc(db, 'settings', 'store'),
        (snap) => {
          if (snap.exists()) setSettingsState(snap.data());
        },
        (err) => console.warn('Firestore listener (settings):', err?.message)
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, []);

  // Build live notifications from Firestore orders, low-stock products, and custom orders
  useEffect(() => {
    const generated = [];
    orders
      .filter((o) => o.orderStatus === 'Pending')
      .slice(0, 2)
      .forEach((o) => {
        generated.push({
          id: `notif-ord-${o.id}`,
          title: `Pending Order #${o.id}`,
          desc: `${o.customerName} placed an order`,
          time: o.orderDate,
          read: false,
        });
      });

    products
      .filter((p) => p.stock <= p.lowStockThreshold)
      .slice(0, 2)
      .forEach((p) => {
        generated.push({
          id: `notif-stk-${p.id}`,
          title: 'Low Stock Alert',
          desc: `${p.name} has ${p.stock} left`,
          time: p.updatedAt,
          read: false,
        });
      });

    customOrders
      .filter((c) => c.status === 'New Request')
      .slice(0, 2)
      .forEach((c) => {
        generated.push({
          id: `notif-cst-${c.id}`,
          title: `Custom Request #${c.id}`,
          desc: `${c.customerName} requested ${c.productType}`,
          time: c.requestDate,
          read: false,
        });
      });

    setNotifications(generated);
  }, [orders, products, customOrders]);

  // Website content & Settings setters that persist to Firestore
  const setWebsiteContent = (updater) => {
    const next = typeof updater === 'function' ? updater(websiteContent) : updater;
    setWebsiteContentState(next);
    setDoc(doc(db, 'websiteContent', 'main'), next).catch((err) =>
      handleFirebaseError(err, 'Failed to save website content')
    );
  };

  const setSettings = async (updater) => {
    const next = typeof updater === 'function' ? updater(settings) : updater;
    setSettingsState(next);
    try {
      await setDoc(doc(db, 'settings', 'store'), next, { merge: true });
      addToast('Store & admin settings saved to Firebase');
      return true;
    } catch (err) {
      handleFirebaseError(err, 'Failed to save settings');
      return false;
    }
  };

  // Product CRUD
  const addProduct = async (product) => {
    const newProd = {
      ...product,
      id: `prod-${Date.now()}`,
      unitsSold: 0,
      revenue: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    try {
      await setDoc(doc(db, 'products', newProd.id), newProd);
      addToast(`"${newProd.name}" ${newProd.status === 'Draft' ? 'saved as draft' : 'published'}`);
    } catch (err) {
      handleFirebaseError(err, 'Failed to save product');
    }
    return newProd;
  };

  const updateProduct = async (id, updates) => {
    const payload = { ...updates, updatedAt: new Date().toISOString().slice(0, 10) };
    try {
      await updateDoc(doc(db, 'products', id), payload);
      addToast('Product updated successfully');
    } catch (err) {
      handleFirebaseError(err, 'Failed to update product');
    }
  };

  const deleteProduct = async (id) => {
    const target = products.find((p) => p.id === id);
    try {
      await deleteDoc(doc(db, 'products', id));
      addToast(`Deleted "${target?.name ?? 'product'}"`, 'info');
    } catch (err) {
      handleFirebaseError(err, 'Failed to delete product');
    }
  };

  // Category CRUD
  const addCategory = async (cat) => {
    const newCat = { ...cat, id: `cat-${Date.now()}`, totalProducts: 0 };
    try {
      await setDoc(doc(db, 'categories', newCat.id), newCat);
      addToast(`Category "${newCat.name}" added`);
    } catch (err) {
      handleFirebaseError(err, 'Failed to add category');
    }
  };

  const updateCategory = async (id, updates) => {
    try {
      await updateDoc(doc(db, 'categories', id), updates);
      addToast('Category updated');
    } catch (err) {
      handleFirebaseError(err, 'Failed to update category');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      addToast('Category removed', 'info');
    } catch (err) {
      handleFirebaseError(err, 'Failed to delete category');
    }
  };

  // Order CRUD
  const updateOrderStatus = async (orderId, newStatus) => {
    const steps = ['Order Placed', 'Order Confirmed', 'Preparing Product', 'Shipped', 'Delivered'];
    const targetIndex =
      newStatus === 'Pending'
        ? 0
        : newStatus === 'Confirmed'
        ? 1
        : newStatus === 'Processing'
        ? 2
        : newStatus === 'Shipped'
        ? 3
        : newStatus === 'Delivered'
        ? 4
        : -1;

    const currentOrder = orders.find((o) => o.id === orderId);
    if (!currentOrder) return;

    const nowStr = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const nextTimeline =
      newStatus === 'Cancelled'
        ? [
            { step: 'Order Placed', date: currentOrder.timeline[0]?.date || nowStr, completed: true },
            { step: 'Cancelled', date: nowStr, completed: false },
          ]
        : steps.map((step, idx) => ({
            step,
            date:
              idx <= targetIndex
                ? currentOrder.timeline[idx]?.completed
                  ? currentOrder.timeline[idx].date
                  : nowStr
                : 'Pending',
            completed: idx <= targetIndex,
          }));

    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus: newStatus,
        timeline: nextTimeline,
      });
      addToast(`Order ${orderId} marked as ${newStatus}`);
    } catch (err) {
      handleFirebaseError(err, 'Failed to update order');
    }
  };

  // Inventory adjustment
  const adjustStock = async (productId, delta, reason = 'Manual adjustment') => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const nextStock = Math.max(0, prod.stock + delta);
    const nextStatus =
      nextStock === 0 ? 'Out of Stock' : prod.status === 'Out of Stock' ? 'Active' : prod.status;
    const updatedAt = new Date().toISOString().slice(0, 10);

    const entry = {
      id: `inv-${Date.now()}`,
      productName: prod.name,
      sku: prod.sku,
      change: delta >= 0 ? `+${delta}` : `${delta}`,
      reason,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    try {
      await updateDoc(doc(db, 'products', productId), {
        stock: nextStock,
        status: nextStatus,
        updatedAt,
      });
      await setDoc(doc(db, 'inventoryHistory', entry.id), entry);
      addToast(`Stock updated for ${prod.name} (${nextStock} left)`);
    } catch (err) {
      handleFirebaseError(err, 'Failed to update inventory');
    }
  };

  // Custom Orders
  const updateCustomOrder = async (id, updates) => {
    try {
      await updateDoc(doc(db, 'customOrders', id), updates);
      if (updates.status) {
        addToast(`Custom request ${id} → ${updates.status}`);
      } else {
        addToast(`Quotation saved for ${id}`);
      }
    } catch (err) {
      handleFirebaseError(err, 'Failed to update custom order');
    }
  };

  // Reviews
  const updateReview = async (id, updates) => {
    try {
      await updateDoc(doc(db, 'reviews', id), updates);
      addToast('Review updated');
    } catch (err) {
      handleFirebaseError(err, 'Failed to update review');
    }
  };

  const deleteReview = async (id) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      addToast('Review deleted', 'info');
    } catch (err) {
      handleFirebaseError(err, 'Failed to delete review');
    }
  };

  // Discounts
  const addDiscount = async (disc) => {
    const newDisc = { ...disc, id: `disc-${Date.now()}`, usedCount: 0 };
    try {
      await setDoc(doc(db, 'discounts', newDisc.id), newDisc);
      addToast(`Offer ${newDisc.code} created`);
    } catch (err) {
      handleFirebaseError(err, 'Failed to create offer');
    }
  };

  const toggleDiscount = async (id) => {
    const target = discounts.find((d) => d.id === id);
    if (!target) return;
    const nextActive = !target.active;
    try {
      await updateDoc(doc(db, 'discounts', id), { active: nextActive });
      addToast('Offer status updated');
    } catch (err) {
      handleFirebaseError(err, 'Failed to toggle offer');
    }
  };

  const deleteDiscount = async (id) => {
    try {
      await deleteDoc(doc(db, 'discounts', id));
      addToast('Offer deleted', 'info');
    } catch (err) {
      handleFirebaseError(err, 'Failed to delete offer');
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Payment Verification (Admin Approve / Reject with Audit History)
  const verifyPayment = async (paymentId, decision, adminEmail = 'Admin', note = '') => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const auditEntry = {
      action: decision,
      by: adminEmail,
      at: nowIso,
      note:
        note.trim() ||
        (decision === 'APPROVED'
          ? 'Admin verified UTR & screenshot'
          : 'Admin rejected payment verification'),
    };

    try {
      await updateDoc(doc(db, 'payments', paymentId), {
        status: decision,
        verifiedBy: adminEmail,
        verifiedAt: nowIso,
        auditHistory: [...(target.auditHistory || []), auditEntry],
      });

      if (target.orderId) {
        const linkedOrder = orders.find((o) => o.id === target.orderId);
        const nextOrderUpdates = {
          paymentStatus: decision === 'APPROVED' ? 'Paid' : 'Rejected',
        };
        if (decision === 'APPROVED' && linkedOrder?.orderStatus === 'Pending') {
          const today = nowIso.slice(0, 10);
          nextOrderUpdates.orderStatus = 'Confirmed';
          if (Array.isArray(linkedOrder.timeline)) {
            nextOrderUpdates.timeline = linkedOrder.timeline.map((t, idx) =>
              idx <= 1 ? { ...t, completed: true, date: t.completed ? t.date : today } : t
            );
          }
        }
        await updateDoc(doc(db, 'orders', target.orderId), nextOrderUpdates);
      }

      addToast(
        decision === 'APPROVED'
          ? `Payment ${target.utr} approved & order confirmed`
          : `Payment ${target.utr} rejected`,
        decision === 'APPROVED' ? 'success' : 'info'
      );
    } catch (err) {
      handleFirebaseError(err, 'Failed to verify payment');
    }
  };

  const resetDemoData = async () => {
    try {
      await seedFirestore(true);
      addToast('Data seeded to Firebase', 'info');
    } catch (err) {
      handleFirebaseError(err, 'Failed to seed Firebase data');
    }
  };

  // Manual UPI Payment Settings & Verification
  const saveUpiSettings = async (nextSettings) => {
    const adminEmail = auth.currentUser?.email || 'admin@knote.in';
    const payload = {
      ...nextSettings,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
    };
    try {
      await setDoc(doc(db, 'paymentSettings', 'upi'), payload, { merge: true });
      setUpiSettings(payload);
      addToast('UPI payment settings saved');
      return true;
    } catch (err) {
      handleFirebaseError(err, 'Failed to save UPI settings');
      return false;
    }
  };

  const approvePayment = async (paymentId) => {
    const adminEmail = auth.currentUser?.email || 'admin@knote.in';
    const now = new Date();
    const nowIso = now.toISOString();
    const formattedNow = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    try {
      await runTransaction(db, async (transaction) => {
        const payRef = doc(db, 'payments', paymentId);
        const paySnap = await transaction.get(payRef);
        if (!paySnap.exists()) {
          throw new Error('Payment record not found.');
        }

        const payment = paySnap.data();
        if (payment.status === 'APPROVED' || payment.status === 'PAID') {
          throw new Error('This payment has already been approved.');
        }

        const normalizedUtr = (payment.utr || '').trim().toUpperCase();
        if (!normalizedUtr) {
          throw new Error('Payment is missing a valid UTR.');
        }

        const utrLockRef = doc(db, 'utrLocks', normalizedUtr);
        const utrLockSnap = await transaction.get(utrLockRef);
        if (utrLockSnap.exists() && utrLockSnap.data().paymentId !== paymentId) {
          throw new Error(
            `Duplicate UTR detected: ${normalizedUtr} is already approved for order ${utrLockSnap.data().orderId}.`
          );
        }

        const orderRef = doc(db, 'orders', payment.orderId);
        const orderSnap = await transaction.get(orderRef);

        const nextAudit = [
          ...(Array.isArray(payment.auditHistory) ? payment.auditHistory : []),
          {
            action: 'APPROVED',
            by: adminEmail,
            at: nowIso,
            note: 'Verified in merchant UPI/bank account',
          },
        ];

        transaction.set(utrLockRef, {
          utr: normalizedUtr,
          paymentId,
          orderId: payment.orderId,
          approvedAt: nowIso,
          approvedBy: adminEmail,
        });

        transaction.update(payRef, {
          status: 'APPROVED',
          verifiedBy: adminEmail,
          verifiedAt: nowIso,
          auditHistory: nextAudit,
        });

        if (orderSnap.exists()) {
          const orderData = orderSnap.data();
          const currentTimeline = Array.isArray(orderData.timeline) ? orderData.timeline : [];
          const nextTimeline =
            currentTimeline.length > 0
              ? currentTimeline.map((step, idx) =>
                  idx <= 1
                    ? {
                        ...step,
                        completed: true,
                        date: step.completed ? step.date : formattedNow,
                      }
                    : step
                )
              : [
                  { step: 'Order Placed', date: formattedNow, completed: true },
                  { step: 'Order Confirmed', date: formattedNow, completed: true },
                ];

          transaction.update(orderRef, {
            paymentStatus: 'PAID',
            orderStatus:
              !orderData.orderStatus || orderData.orderStatus === 'Pending'
                ? 'Confirmed'
                : orderData.orderStatus,
            verifiedBy: adminEmail,
            verifiedAt: nowIso,
            timeline: nextTimeline,
            customerNotification: {
              type: 'PAYMENT_APPROVED',
              message: `Your UPI payment (UTR ${normalizedUtr}) has been verified and confirmed.`,
              at: nowIso,
            },
          });
        }
      });

      addToast(`Payment ${paymentId} approved & order marked PAID`);
      return true;
    } catch (err) {
      handleFirebaseError(err, 'Approval failed');
      return false;
    }
  };

  const rejectPayment = async (paymentId, reason, note = '') => {
    const adminEmail = auth.currentUser?.email || 'admin@knote.in';
    const nowIso = new Date().toISOString();

    try {
      await runTransaction(db, async (transaction) => {
        const payRef = doc(db, 'payments', paymentId);
        const paySnap = await transaction.get(payRef);
        if (!paySnap.exists()) {
          throw new Error('Payment record not found.');
        }

        const payment = paySnap.data();
        if (payment.status === 'APPROVED' || payment.status === 'PAID') {
          throw new Error('Cannot reject an already approved payment.');
        }

        const orderRef = doc(db, 'orders', payment.orderId);
        const orderSnap = await transaction.get(orderRef);

        const nextAudit = [
          ...(Array.isArray(payment.auditHistory) ? payment.auditHistory : []),
          {
            action: 'REJECTED',
            by: adminEmail,
            at: nowIso,
            reason,
            note: note || reason,
          },
        ];

        transaction.update(payRef, {
          status: 'REJECTED',
          rejectionReason: reason,
          rejectionNote: note,
          rejectedBy: adminEmail,
          rejectedAt: nowIso,
          auditHistory: nextAudit,
        });

        if (orderSnap.exists()) {
          transaction.update(orderRef, {
            paymentStatus: 'REJECTED',
            rejectionReason: reason,
            rejectionNote: note,
            customerNotification: {
              type: 'PAYMENT_REJECTED',
              message: `Payment rejected (${reason}). ${note ? note + ' ' : ''}Please resubmit a valid UPI payment.`,
              at: nowIso,
            },
          });
        }
      });

      addToast(`Payment ${paymentId} rejected`, 'info');
      return true;
    } catch (err) {
      handleFirebaseError(err, 'Rejection failed');
      return false;
    }
  };

  return (
    <StoreContext.Provider
      value={{
        loading,
        products,
        categories,
        orders,
        payments,
        upiSettings,
        customOrders,
        saveUpiSettings,
        approvePayment,
        rejectPayment,
        customers,
        reviews,
        discounts,
        inventoryHistory,
        websiteContent,
        setWebsiteContent,
        settings,
        setSettings,
        notifications,
        markAllNotificationsRead,
        toasts,
        addToast,
        dismissToast,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
        verifyPayment,
        adjustStock,
        updateCustomOrder,
        updateReview,
        deleteReview,
        addDiscount,
        toggleDiscount,
        deleteDiscount,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
