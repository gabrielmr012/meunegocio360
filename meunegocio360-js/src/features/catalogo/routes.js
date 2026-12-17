export const catalogoPageLoaders = {
  list: () => import('./pages/CatalogoListPage.jsx'),
  form: () => import('./pages/CatalogoFormPage.jsx'),
  categorias: () => import('./pages/CategoriasPage.jsx'),
  selectorDev: () => import('./pages/ItemCatalogoSelectDevPage.jsx'),
};
