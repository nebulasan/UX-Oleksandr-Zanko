import { useId, useRef, useState, type FormEvent } from 'react';
import { useEnergy } from '../../context/EnergyContext';
import { SUGGESTED_ROOM_NAMES } from '../../data/mockData';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface AddRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddRoomModal({ isOpen, onClose }: AddRoomModalProps) {
  const { addRoom } = useEnergy();
  const [name, setName] = useState('Living Room');
  const [pulseTick, setPulseTick] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = addRoom(name);
    if (!res.ok) {
      setError(res.error ?? 'Invalid room name.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setName('Living Room');
    onClose();
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} title="Add room" width={520} onClose={handleClose}>
      <form className="se-modal__body" onSubmit={handleSubmit} noValidate>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: '22px' }}>
          Create a room to organize your sensors.
          <br />
          Choose an example name below or type your own.
        </p>

        <div className="field-group">
          <label htmlFor={inputId} className="field-label">
            Room name
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            className={`field-input ${pulseTick > 0 ? 'anim-input-pick' : ''}`}
            key={pulseTick}
            value={name}
            autoFocus
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Living Room"
          />
          {error && (
            <p id={errorId} className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="suggestions-row" aria-label="Suggested room names">
          {SUGGESTED_ROOM_NAMES.map((suggestion) => (
            <Button
              key={suggestion}
              variant={name === suggestion ? 'selected' : 'secondary'}
              onClick={() => {
                setName(suggestion);
                setPulseTick((t) => t + 1);
                setError(null);
              }}
            >
              {suggestion}
            </Button>
          ))}
        </div>

        <div className="modal-actions-2">
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Add room
          </Button>
        </div>
      </form>
    </Modal>
  );
}
