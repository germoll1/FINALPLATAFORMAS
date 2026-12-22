import React from "react";
import Modal from "react-bootstrap/Modal";
import Button from "../atoms/Button";
export default function ConfirmModal({
  show,
  close,
  title,
  children,
  confirm,
  label,
  busy,
}) {
  return (
    <Modal centered show={show} onHide={close} aria-labelledby="confirm-title">
      <Modal.Header closeButton>
        <Modal.Title id="confirm-title">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={close}>
          Cancelar
        </Button>
        <Button variant="danger" disabled={busy} onClick={confirm}>
          {label}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
