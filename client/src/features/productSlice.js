import { createSlice } from "@reduxjs/toolkit";
import http from "../helpers/http";
import { showError } from "../helpers/alert";

const initialState = {
  data: [],
  loading: false,
  error: "",
};

export const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    fetchPending: (state) => {
      state.loading = true;
      state.error = "";
    },
    fetchSuccess: (state, action) => {
      state.data = action.payload;
      state.loading = false;
    },
    fetchError: (state, action) => {
      state.data = [];
      state.loading = false;
      state.error = action.payload;
    },
    // After a stock movement: use the product from the server response, no refetch needed.
    updateStock: (state, action) => {
      const product = state.data.find((el) => el.id === action.payload.id);
      if (product) product.stock = action.payload.stock;
    },
  },
});

export const { fetchPending, fetchSuccess, fetchError, updateStock } = productSlice.actions;

export const fetchProducts = (search = "") => async (dispatch) => {
  try {
    dispatch(fetchPending());

    const { data } = await http.get("/products", { params: search ? { search } : {} });

    dispatch(fetchSuccess(data));
  } catch (err) {
    dispatch(fetchError(err.response?.data?.message || "Network error"));
    showError(err);
  }
};

export const productReducer = productSlice.reducer;
