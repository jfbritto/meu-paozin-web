import Swal from 'sweetalert2';

// Configuração base do SweetAlert2
const baseConfig = {
  confirmButtonColor: '#3B82F6', // Azul do Tailwind
  cancelButtonColor: '#6B7280', // Cinza do Tailwind
  background: '#FFFFFF',
  color: '#1F2937',
  customClass: {
    popup: 'rounded-lg shadow-xl',
    confirmButton: 'px-4 py-2 rounded-md font-medium',
    cancelButton: 'px-4 py-2 rounded-md font-medium',
    title: 'text-xl font-bold text-gray-900',
    content: 'text-gray-600',
  },
};

// Alertas de sucesso
export const showSuccess = (title: string, message?: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'success',
    title,
    text: message,
    confirmButtonText: 'OK',
    confirmButtonColor: '#10B981', // Verde do Tailwind
  });
};

// Alertas de erro
export const showError = (title: string, message?: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'error',
    title,
    text: message,
    confirmButtonText: 'OK',
    confirmButtonColor: '#EF4444', // Vermelho do Tailwind
  });
};

// Alertas de aviso
export const showWarning = (title: string, message?: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'warning',
    title,
    text: message,
    confirmButtonText: 'OK',
    confirmButtonColor: '#F59E0B', // Amarelo do Tailwind
  });
};

// Alertas de informação
export const showInfo = (title: string, message?: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'info',
    title,
    text: message,
    confirmButtonText: 'OK',
    confirmButtonColor: '#3B82F6', // Azul do Tailwind
  });
};

// Confirmações
export const showConfirm = (
  title: string,
  message: string,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar'
) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'question',
    title,
    text: message,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  });
};

// Confirmação de exclusão
export const showDeleteConfirm = (itemName: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'warning',
    title: 'Confirmar Exclusão',
    text: `Tem certeza que deseja excluir "${itemName}"? Esta ação não pode ser desfeita.`,
    showCancelButton: true,
    confirmButtonText: 'Sim, excluir',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#EF4444', // Vermelho
    reverseButtons: true,
  });
};

// Loading
export const showLoading = (title = 'Carregando...') => {
  return Swal.fire({
    ...baseConfig,
    title,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

// Fechar loading
export const closeLoading = () => {
  Swal.close();
};

// Toast de sucesso
export const showSuccessToast = (message: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'success',
    title: message,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
};

// Toast de erro
export const showErrorToast = (message: string) => {
  return Swal.fire({
    ...baseConfig,
    icon: 'error',
    title: message,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  });
};

// Input com validação
export const showInput = (
  title: string,
  inputLabel: string,
  inputPlaceholder?: string,
  inputValue = ''
) => {
  return Swal.fire({
    ...baseConfig,
    title,
    input: 'text',
    inputLabel,
    inputPlaceholder,
    inputValue,
    showCancelButton: true,
    confirmButtonText: 'Confirmar',
    cancelButtonText: 'Cancelar',
    inputValidator: (value) => {
      if (!value) {
        return 'Este campo é obrigatório!';
      }
    },
  });
};

export default Swal; 