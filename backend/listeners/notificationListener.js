const parcelEvents = require('../events/parcelEvents');

let registered = false;

const registerNotificationListeners = () => {
  if (registered) return;
  registered = true;

  parcelEvents.on('parcelBooked', (parcel) => {
    setTimeout(() => {
      try {
        console.log(
          `[SMS] Booking confirmation sent for trackingId=${parcel.trackingId} (destination: ${parcel.destinationCity}, charge: Rs. ${parcel.charge})`
        );
      } catch (error) {
        console.error('[SMS] Failed to send booking SMS:', error.message);
      }
    }, 2000);
  });

  parcelEvents.on('error', (error) => {
    console.error('[EventEmitter] Error:', error.message);
  });
};

module.exports = { registerNotificationListeners };
