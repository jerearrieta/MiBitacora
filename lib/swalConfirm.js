import Swal from 'sweetalert2';

export async function confirmDelete(message = '¿Eliminar este elemento?') {
  const result = await Swal.fire({
    title: '¿Seguro?',
    text: message,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
    buttonsStyling: false,
    customClass: {
      popup: 'swal2-popup',
      confirmButton: 'swal2-confirm',
      cancelButton: 'swal2-cancel',
    },
    background: '#f9f4ee',
    color: '#141312',
  });

  return result.isConfirmed;
}
