// Kept dependency-free: the browser dashboard imports it through the dashboard contract.
export type Category =
  | 'product-defect-candidate'
  | 'flaky'
  | 'environment'
  | 'planted-defect-lost'
  | 'insufficient-evidence';
