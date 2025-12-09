import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { WalletState } from "../types";

const initialState: WalletState = {
  address: null,
  chainId: null,
  isConnected: false,
  isConnecting: false,
  error: null,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    connectStart: (state) => {
      state.isConnecting = true;
      state.error = null;
    },
    connectSuccess: (
      state,
      action: PayloadAction<{ address: string; chainId: number }>
    ) => {
      state.address = action.payload.address;
      state.chainId = action.payload.chainId;
      state.isConnected = true;
      state.isConnecting = false;
      state.error = null;
    },
    connectFailure: (state, action: PayloadAction<string>) => {
      state.isConnecting = false;
      state.error = action.payload;
    },
    disconnect: (state) => {
      state.address = null;
      state.chainId = null;
      state.isConnected = false;
      state.error = null;
    },
    updateChainId: (state, action: PayloadAction<number>) => {
      state.chainId = action.payload;
    },
  },
});

export const {
  connectStart,
  connectSuccess,
  connectFailure,
  disconnect,
  updateChainId,
} = walletSlice.actions;
export default walletSlice.reducer;
