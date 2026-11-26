import { configureStore } from "@reduxjs/toolkit";
import { productReducer } from "../features/productSlice";
import { movementReducer } from "../features/movementSlice";

export default configureStore({
  reducer: {
    product: productReducer,
    movement: movementReducer,
  },
});
