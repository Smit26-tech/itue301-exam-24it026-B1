const { parcelEvents, EVENTS } = require('../events/parcelEvents');

let listenersRegistered = false;

const registerNotificationListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  parcelEvents.on(EVENTS.PARCEL_BOOKED, (parcel) => {
    console.log(
      `[NOTIFICATION] Parcel ${parcel.trackingId} booked for ${parcel.recipientName} (${parcel.parcelType}, ${parcel.weightKg}kg).`
    );
  });

  parcelEvents.on(EVENTS.PARCEL_STATUS_UPDATED, ({ parcel, previousStatus }) => {
    console.log(
      `[NOTIFICATION] Parcel ${parcel.trackingId} status changed: ${previousStatus} -> ${parcel.status}.`
    );
  });

  parcelEvents.on(EVENTS.PARCEL_CANCELLED, (parcel) => {
    console.log(
      `[NOTIFICATION] Parcel ${parcel.trackingId} has been cancelled.`
    );
  });
};

module.exports = { registerNotificationListeners };
