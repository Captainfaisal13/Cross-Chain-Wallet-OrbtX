import { configureStore } from "@reduxjs/toolkit";
import walletReducer from "./walletSlice";
import transactionReducer from "./transactionSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      wallet: walletReducer,
      transactions: transactionReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false, // Needed for ethers.js objects
      }),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
