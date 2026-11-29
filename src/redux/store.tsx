import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import CategorySlice from "./Category/CategorySlice";
import RegionSlice from "./Region/RegionSlice";
import ProductSlice from "./Product/ProductSlice";
import WebSectionSlice from "./WebSections/WebSectionSlice";
import OrderSlice from "./Order/OrderSlice";
import PaymentSlice from "./Payment/PaymentSlice";
import AdminSlice from "./Admin/AdminSlice";
import MenuSlice from "./Menu/MenuSlice";
import CollectionLayoutSlice from "./CollectionLayout/CollectionLayoutSlice";

export const store = configureStore({
   reducer: {
      [CategorySlice.reducerPath]: CategorySlice.reducer,
      [RegionSlice.reducerPath]: RegionSlice.reducer,
      [ProductSlice.reducerPath]: ProductSlice.reducer,
      [WebSectionSlice.reducerPath]: WebSectionSlice.reducer,
      [OrderSlice.reducerPath]: OrderSlice.reducer,
      [PaymentSlice.reducerPath]: PaymentSlice.reducer,
      [AdminSlice.reducerPath]: AdminSlice.reducer,
      [MenuSlice.reducerPath]: MenuSlice.reducer,
      [CollectionLayoutSlice.reducerPath]: CollectionLayoutSlice.reducer,
   },
   middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
         .concat(CategorySlice.middleware)
         .concat(RegionSlice.middleware)
         .concat(ProductSlice.middleware)
         .concat(WebSectionSlice.middleware)
         .concat(OrderSlice.middleware)
         .concat(PaymentSlice.middleware)
         .concat(AdminSlice.middleware)
         .concat(MenuSlice.middleware)
         .concat(CollectionLayoutSlice.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
