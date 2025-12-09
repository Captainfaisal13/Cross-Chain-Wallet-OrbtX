import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TransactionState, Transaction } from "../types";

const initialState: TransactionState = {
  transactions: [],
  loading: false,
  error: null,
  lastFetched: null,
};

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    fetchStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSuccess: (state, action: PayloadAction<Transaction[]>) => {
      state.transactions = action.payload;
      state.loading = false;
      state.lastFetched = Date.now();
    },
    fetchFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearTransactions: (state) => {
      state.transactions = [];
      state.error = null;
    },
  },
});

export const { fetchStart, fetchSuccess, fetchFailure, clearTransactions } =
  transactionSlice.actions;
export default transactionSlice.reducer;
