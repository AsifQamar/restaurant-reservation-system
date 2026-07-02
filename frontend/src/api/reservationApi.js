import api from "./axios";

export const createReservation = (data) => api.post("/reservations", data).then((r) => r.data);
export const getMyReservations = () => api.get("/reservations/my").then((r) => r.data);
export const cancelMyReservation = (id) =>
  api.put(`/reservations/${id}/cancel`).then((r) => r.data);

export const getAllReservations = (params) =>
  api.get("/reservations", { params }).then((r) => r.data);
export const updateReservation = (id, data) =>
  api.put(`/reservations/${id}`, data).then((r) => r.data);
export const adminCancelReservation = (id) =>
  api.put(`/reservations/${id}/admin-cancel`).then((r) => r.data);
