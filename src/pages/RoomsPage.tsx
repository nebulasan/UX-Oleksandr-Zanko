import { useMemo, useState } from 'react';
import { AddRoomModal } from '../components/modals/AddRoomModal';
import { AssignDeviceModal } from '../components/modals/AssignDeviceModal';
import { DeleteRoomModal } from '../components/modals/DeleteRoomModal';
import { Button } from '../components/ui/Button';
import { DeviceEditPanel } from '../components/ui/DeviceEditPanel';
import { DeviceIcon } from '../components/ui/DeviceIcon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useEnergy } from '../context/EnergyContext';

export function RoomsPage() {
  const { rooms, devices, setRoute, toggleDevice } = useEnergy();

  const [selectedRoom, setSelectedRoom] = useState<string>('ALL');
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);
  const [assignModalRoom, setAssignModalRoom] = useState<string | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const unassignedDevices = useMemo(
    () => devices.filter((d) => !d.room || !rooms.includes(d.room)),
    [devices, rooms]
  );

  const visibleSections = useMemo(() => {
    if (selectedRoom === 'ALL') {
      const list = rooms.map((room) => ({
        name: room,
        isUnassigned: false,
        items: devices.filter((d) => d.room === room),
      }));
      if (unassignedDevices.length > 0) {
        list.push({
          name: 'Unassigned',
          isUnassigned: true,
          items: unassignedDevices,
        });
      }
      return list;
    }

    if (selectedRoom === 'UNASSIGNED') {
      return [
        {
          name: 'Unassigned',
          isUnassigned: true,
          items: unassignedDevices,
        },
      ];
    }

    return [
      {
        name: selectedRoom,
        isUnassigned: false,
        items: devices.filter((d) => d.room === selectedRoom),
      },
    ];
  }, [selectedRoom, rooms, devices, unassignedDevices]);

  const openAssignForRoom = (room: string | null) => {
    setAssignModalRoom(room);
    setAssignModalOpen(true);
  };

  return (
    <>
      <div className="rooms-topbar">
        <div className="rooms-topbar__tabs" role="tablist" aria-label="Device views">
          <Button
            variant="secondary"
            role="tab"
            aria-selected={false}
            onClick={() => setRoute('devices')}
          >
            All sensors
          </Button>
          <Button variant="primary" role="tab" aria-selected={true}>
            Rooms
          </Button>
        </div>

        <div className="rooms-topbar__actions">
          <Button
            variant="primary"
            onClick={() => openAssignForRoom(selectedRoom !== 'ALL' && selectedRoom !== 'UNASSIGNED' ? selectedRoom : null)}
          >
            + Add device
          </Button>
          <Button variant="secondary" onClick={() => setAddRoomOpen(true)}>
            + Add room
          </Button>
        </div>
      </div>

      <div className="rooms-layout">
        <aside className="rooms-panel" aria-label="Rooms list">
          <div className="rooms-panel__header">
            <span>Rooms</span>
            <span>{rooms.length}</span>
          </div>

          <div
            className={`room-choice-row ${
              selectedRoom === 'ALL' ? 'room-choice-row--selected' : ''
            }`}
          >
            <button
              type="button"
              className="room-choice-row__select"
              aria-current={selectedRoom === 'ALL' ? 'true' : undefined}
              onClick={() => setSelectedRoom('ALL')}
            >
              <span className="room-choice-row__name">All rooms</span>
              <span className="room-choice-row__count">Devices: {devices.length}</span>
            </button>
          </div>

          {rooms.map((room) => {
            const count = devices.filter((d) => d.room === room).length;
            const isSelected = selectedRoom === room;
            return (
              <div
                key={room}
                className={`room-choice-row ${isSelected ? 'room-choice-row--selected' : ''}`}
              >
                <button
                  type="button"
                  className="room-choice-row__select"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => setSelectedRoom(room)}
                >
                  <span className="room-choice-row__name">{room}</span>
                  <span className="room-choice-row__count">Devices: {count}</span>
                </button>
                <Button
                  variant="secondary"
                  size="compact"
                  aria-label={`Delete ${room}`}
                  onClick={() => setRoomToDelete(room)}
                >
                  Delete
                </Button>
              </div>
            );
          })}

          {unassignedDevices.length > 0 && (
            <div
              className={`room-choice-row ${
                selectedRoom === 'UNASSIGNED' ? 'room-choice-row--selected' : ''
              }`}
            >
              <button
                type="button"
                className="room-choice-row__select"
                aria-current={selectedRoom === 'UNASSIGNED' ? 'true' : undefined}
                onClick={() => setSelectedRoom('UNASSIGNED')}
              >
                <span className="room-choice-row__name">Unassigned</span>
                <span className="room-choice-row__count">
                  Devices: {unassignedDevices.length}
                </span>
              </button>
            </div>
          )}
        </aside>

        <section key={selectedRoom} className="rooms-content anim-filter-switch" aria-label="Room sensors">
          <div className="rooms-content__heading">
            <h2>
              {selectedRoom === 'ALL'
                ? 'All rooms'
                : selectedRoom === 'UNASSIGNED'
                  ? 'Unassigned'
                  : selectedRoom}
            </h2>
            <p>Select a room to filter sensors. Removing a room keeps its sensors.</p>
          </div>

          {visibleSections.map((section) => {
            const totalKwh = section.items.reduce((sum, d) => sum + d.powerKwh, 0);
            return (
              <div key={section.name} className="room-section">
                <div className="room-section__header">
                  <h3 className="room-section__name">{section.name}</h3>
                  <span className="room-section__count">
                    Devices: <strong>{section.items.length}</strong>
                  </span>
                  <span className="room-section__metrics">{totalKwh.toFixed(1)} kWh</span>
                  {!section.isUnassigned && (
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={() => openAssignForRoom(section.name)}
                    >
                      Add device
                    </Button>
                  )}
                </div>

                {section.items.length === 0 ? (
                  <div className="empty-state-box">
                    No sensors assigned to {section.name} yet. Use <strong>Add device</strong> to
                    assign an existing sensor here.
                  </div>
                ) : (
                  section.items.map((device) => {
                    const isEditing = editingDeviceId === device.id;
                    return (
                      <article
                        key={device.id}
                        className={`room-sensor-card room-sensor-card--stack ${
                          isEditing ? 'device-card--editing' : ''
                        }`}
                      >
                        <div className="room-sensor-card__row">
                          <div className="room-sensor-card__glyph" aria-hidden="true">
                            <DeviceIcon icon={device.icon} size={20} />
                          </div>
                          <div className="room-sensor-card__info">
                            <h4 className="room-sensor-card__name">{device.name}</h4>
                            <p className="room-sensor-card__room">
                              {device.room ?? 'Unassigned'}
                              {device.dailyLimitKwh !== null
                                ? ` · Lim ${device.dailyLimitKwh} kWh`
                                : ''}
                              {device.monthlyLimitEur !== null
                                ? ` · €${device.monthlyLimitEur}/mo`
                                : ''}
                            </p>
                          </div>
                          <span className="room-sensor-card__power">
                            {device.powerKwh.toFixed(1)} kWh
                          </span>
                          <div className="device-row-controls">
                            <Button
                              variant={isEditing ? 'selected' : 'secondary'}
                              size="compact"
                              aria-expanded={isEditing}
                              aria-label={`${isEditing ? 'Close editor for' : 'Edit'} ${device.name}`}
                              onClick={() =>
                                setEditingDeviceId((prev) =>
                                  prev === device.id ? null : device.id
                                )
                              }
                            >
                              {isEditing ? 'Close' : 'Edit'}
                            </Button>
                            <StatusBadge
                              isOn={device.isOn}
                              deviceName={device.name}
                              onToggle={() => toggleDevice(device.id)}
                            />
                          </div>
                        </div>

                        <DeviceEditPanel
                          device={device}
                          isOpen={isEditing}
                          compact
                          onClose={() => setEditingDeviceId(null)}
                        />
                      </article>
                    );
                  })
                )}
              </div>
            );
          })}
        </section>
      </div>

      <AddRoomModal isOpen={addRoomOpen} onClose={() => setAddRoomOpen(false)} />

      <DeleteRoomModal
        roomName={roomToDelete}
        onClose={() => setRoomToDelete(null)}
        onDeleted={(deleted) => {
          if (selectedRoom === deleted) {
            setSelectedRoom('ALL');
          }
        }}
      />

      <AssignDeviceModal
        isOpen={assignModalOpen}
        preselectedRoom={assignModalRoom}
        onClose={() => setAssignModalOpen(false)}
      />
    </>
  );
}
