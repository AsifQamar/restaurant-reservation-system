import api from "./axios";

export const getTables = () => api.get("/tables").then((r) => r.data);
export const getAllTablesAdmin = () => api.get("/tables/all").then((r) => r.data);
export const getAvailableTables = (params) =>
  api.get("/tables/available", { params }).then((r) => r.data);
export const createTable = (data) => api.post("/tables", data).then((r) => r.data);
export const updateTable = (id, data) => api.put(`/tables/${id}`, data).then((r) => r.data);
export const deleteTable = (id) => api.delete(`/tables/${id}`).then((r) => r.data);
