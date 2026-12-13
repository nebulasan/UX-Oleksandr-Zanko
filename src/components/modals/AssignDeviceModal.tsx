import { useEffect, useState } from 'react';
import { useEnergy } from '../../context/EnergyContext';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface AssignDeviceModalProps {
  isOpen: boolean;
  preselectedRoom: string | null;
  onClose: () => void;
}

export function AssignDeviceModal({
  isOpen,
  preselectedRoom,
  onClose,
}: AssignDeviceModalProps) {
  const { rooms, devices, assignDeviceToRoom, openSensorWizard } = useEnergy();
  const [targetRoom, setTargetRoom] = useState<string>(preselectedRoom ?? rooms[0] ?? '');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(devices[0]?.id ?? '');

  useEffect(() => {
    if (isOpen) {
      setTargetRoom(preselectedRoom ?? rooms[0] ?? '');
      setSelectedDeviceId(devices[0]?.id ?? '');
    }
  }, [isOpen, preselectedRoom, rooms, devices]);

  const handleAssign = () => {
    if (!targetRoom || !selectedDeviceId) return;
    assignDeviceToRoom(selectedDeviceId, targetRoom);
    onClose();
  };

  const handleConnectNewSensor = () => {
    onClose();
    openSensorWizard('welcome');
  };

  return (
    <Modal isOpen={isOpen} title="Add device to room" width={600} onClose={onClose}>
      <div className="se-modal__body">
        <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: '18px' }}>
          Choose a room and a device. If the device is already assigned, it will move from its
          current room.
        </p>

        <div className="field-group">
          <span className="field-label">Room</span>
          {rooms.length === 0 ? (
            <div className="empty-state-box">No rooms available yet. Create a room first.</div>
          ) : (
            <div className="room-pills-grid" role="radiogroup" aria-label="Choose destination room">
              {rooms.map((room) => (
                <Button
                  key={room}
                  variant={targetRoom === room ? 'selected' : 'secondary'}
                  role="radio"
                  aria-checked={targetRoom === room}
                  onClick={() => setTargetRoom(room)}
                >
                  {room}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="field-group">
          <span className="field-label">Device</span>
          <div className="device-choice-list" role="radiogroup" aria-label="Choose device">
            {devices.map((device) => {
              const selected = selectedDeviceId === device.id;
              return (
                <button
                  key={device.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`device-choice-btn ${selected ? 'device-choice-btn--selected' : ''}`}
                  onClick={() => setSelectedDeviceId(device.id)}
                >
                  <span className="device-choice-btn__radio" aria-hidden="true">
                    {selected ? '●' : '○'}
                  </span>
                  <span>
                    <strong style={{ display: 'block', fontSize: 12 }}>{device.name}</strong>
                    <span style={{ display: 'block', fontSize: 11, color: 'var(--color-text-secondary)' }}>
                      {device.room ?? 'Unassigned'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="modal-actions-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!targetRoom || !selectedDeviceId}
            onClick={handleAssign}
          >
            Add device
          </Button>
        </div>

        <Button
          variant="secondary"
          size="compact"
          fullWidth
          onClick={handleConnectNewSensor}
        >
          Connect a new sensor instead
        </Button>
      </div>
    </Modal>
  );
}
