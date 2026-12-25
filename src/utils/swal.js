/**
 * swal.js — Lazy-loaded SweetAlert2 helper so the 79 kB chunk is only
 * downloaded when a confirmation dialog/alert is actually shown.
 */

let _swalPromise = null;

export const getSwal = async () => {
  if (!_swalPromise) {
    _swalPromise = import('sweetalert2').then((m) => m.default);
  }
  return _swalPromise;
};

export const fireSwal = async (options, ...rest) => {
  const Swal = await getSwal();
  return Swal.fire(options, ...rest);
};
