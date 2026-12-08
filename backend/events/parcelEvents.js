const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter();

const EVENTS = {
  PARCEL_BOOKED: 'parcel:booked',
  PARCEL_STATUS_UPDATED: 'parcel:statusUpdated',
  PARCEL_CANCELLED: 'parcel:cancelled',
};

module.exports = {
  parcelEvents,
  EVENTS,
};
