import { collection, doc, getDocs, limit, query, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/mockProducts';
import {
  INITIAL_CUSTOM_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_DISCOUNTS,
  INITIAL_INVENTORY_HISTORY,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_WEBSITE_CONTENT,
} from '../data/mockOrders';

export async function seedFirestore(force = false) {
  if (!force) {
    const existing = await getDocs(query(collection(db, 'products'), limit(1)));
    if (!existing.empty) return false;
  }

  const batch = writeBatch(db);

  INITIAL_PRODUCTS.forEach((item) => {
    batch.set(doc(db, 'products', item.id), item);
  });

  INITIAL_CATEGORIES.forEach((item) => {
    batch.set(doc(db, 'categories', item.id), item);
  });

  INITIAL_ORDERS.forEach((item) => {
    batch.set(doc(db, 'orders', item.id), item);
  });

  INITIAL_CUSTOM_ORDERS.forEach((item) => {
    batch.set(doc(db, 'customOrders', item.id), item);
  });

  INITIAL_CUSTOMERS.forEach((item) => {
    batch.set(doc(db, 'customers', item.id), item);
  });

  INITIAL_REVIEWS.forEach((item) => {
    batch.set(doc(db, 'reviews', item.id), item);
  });

  INITIAL_DISCOUNTS.forEach((item) => {
    batch.set(doc(db, 'discounts', item.id), item);
  });

  INITIAL_INVENTORY_HISTORY.forEach((item) => {
    batch.set(doc(db, 'inventoryHistory', item.id), item);
  });

  batch.set(doc(db, 'websiteContent', 'main'), INITIAL_WEBSITE_CONTENT);
  batch.set(doc(db, 'settings', 'store'), INITIAL_SETTINGS);

  await batch.commit();
  return true;
}
