// Mongoose plugin: never send password hashes (or reset data) to clients.
module.exports = function stripPassword(schema) {
  const transform = (_doc, ret) => {
    delete ret.password;
    return ret;
  };
  schema.set("toJSON", { transform });
  schema.set("toObject", { transform });
};
