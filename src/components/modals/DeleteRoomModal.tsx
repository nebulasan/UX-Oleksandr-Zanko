import { useEnergy } from '../../context/EnergyContext';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface DeleteRoomModalProps {
  roomName: string | null;
  onClose: () => void;
  onDeleted: (deletedRoom: string) => void;
}

export function DeleteRoomModal({ roomName, onClose, onDeleted }: DeleteRoomModalProps) {
  const { deleteRoom } = useEnergy();

  const handleConfirm = () => {
    if (!roomName) return;
    deleteRoom(roomName);
    onDeleted(roomName);
    onClose();
  };

  return (
    <Modal isOpen={roomName !== null} title="Delete room" width={520} onClose={onClose}>
      <div className="se-modal__body">
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, lineHeight: '28px' }}>
          Delete {roomName}?
        </h2>

        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: '22px' }}>
          Devices assigned to this room will move to Unassigned. Their readings and settings will be
          kept.
        </p>

        <div className="wizard-guidance">
          <p className="wizard-guidance__title">Your sensors will stay connected</p>
          <p className="wizard-guidance__text">Their readings and settings will not be deleted.</p>
        </div>

        <div className="modal-actions-2">
          <Button variant="secondary" autoFocus onClick={onClose}>
            Keep room
          </Button>
          <Button variant="danger" onClick={handleConfirm}>
            Delete room
          </Button>
        </div>
      </div>
    </Modal>
  );
}
