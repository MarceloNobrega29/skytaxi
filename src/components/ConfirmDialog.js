import { Alert } from 'react-native';

// Wrapper simples sobre Alert nativo do RN.
// Uso: confirmDialog({ title, message, onConfirm, confirmText, destructive })
export function confirmDialog({
  title = 'Confirmação',
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  destructive = false,
}) {
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
}

export default confirmDialog;
