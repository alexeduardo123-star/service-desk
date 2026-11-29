import api from "./api";
import { createResourceService } from "./resourceService";

const base = createResourceService("/categorias");

export default {
  ...base,
  // filtros: { departamentoId } -> só as categorias do setor (e as sem setor).
  listar: async (filtros = {}) => (await api.get("/categorias", { params: filtros })).data,
};
