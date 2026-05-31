import { AlertModal, type AlertAction } from "./Alert";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const actions: AlertAction[] = [
    { label: cancelLabel, style: "cancel", onPress: onCancel },
    {
      label: confirmLabel,
      style: destructive ? "destructive" : "default",
      onPress: onConfirm,
    },
  ];

  return (
    <AlertModal
      visible={visible}
      title={title}
      message={message}
      type={destructive ? "warning" : "info"}
      actions={actions}
      onDismiss={onCancel}
    />
  );
}
