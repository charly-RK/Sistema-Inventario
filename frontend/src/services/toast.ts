import { toast } from "react-toastify";

const ToastService = {
  success: (mensaje: string) =>
    toast.success(mensaje, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "colored",
    }),

  error: (mensaje: string) =>
    toast.error(mensaje, {
      position: "top-right",
      autoClose: 3000,
      theme: "colored",
    }),

  info: (mensaje: string) =>
    toast.info(mensaje, {
      position: "top-right",
      autoClose: 3000,
      theme: "colored",
    }),

  warning: (mensaje: string) =>
    toast.warning(mensaje, {
      position: "top-right",
      autoClose: 3000,
      theme: "colored",
    }),

    confirm: (mensaje: string) =>
    toast.success(mensaje, {
      position: "bottom-right",
      autoClose: 3000,
      theme: "colored",
    }),
};

export default ToastService;
