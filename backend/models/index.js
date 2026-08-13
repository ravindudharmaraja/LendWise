const Sequelize = require('sequelize');
const sequelize = require('../config/database');

// Import all models
const User = require('./User')(sequelize, Sequelize);
const UserProfile = require('./UserProfile')(sequelize, Sequelize);
const Record = require('./Record')(sequelize, Sequelize);
const Payment = require('./Payment')(sequelize, Sequelize);
const Reminder = require('./Reminder')(sequelize, Sequelize);
const ActivityLog = require('./ActivityLog')(sequelize, Sequelize);
const AuditLog = require('./AuditLog')(sequelize, Sequelize);

// Set up associations
// User <-> UserProfile (One-to-One)
User.hasOne(UserProfile, { 
  foreignKey: 'user_id', 
  as: 'profile',
  onDelete: 'CASCADE'
});
UserProfile.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'user'
});

// User <-> Record (One-to-Many)
User.hasMany(Record, { 
  foreignKey: 'user_id', 
  as: 'records',
  onDelete: 'CASCADE'
});
Record.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'user'
});

// Record <-> Payment (One-to-Many)
Record.hasMany(Payment, { 
  foreignKey: 'record_id', 
  as: 'payments',
  onDelete: 'CASCADE'
});
Payment.belongsTo(Record, { 
  foreignKey: 'record_id',
  as: 'record'
});

// User <-> Payment (One-to-Many)
User.hasMany(Payment, { 
  foreignKey: 'user_id', 
  as: 'user_payments',
  onDelete: 'CASCADE'
});
Payment.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'payment_user'
});

// Record <-> Reminder (One-to-Many)
Record.hasMany(Reminder, { 
  foreignKey: 'record_id', 
  as: 'reminders',
  onDelete: 'CASCADE'
});
Reminder.belongsTo(Record, { 
  foreignKey: 'record_id',
  as: 'record'
});

// User <-> Reminder (One-to-Many)
User.hasMany(Reminder, { 
  foreignKey: 'user_id', 
  as: 'user_reminders',
  onDelete: 'CASCADE'
});
Reminder.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'reminder_user'
});

// User <-> ActivityLog (One-to-Many)
User.hasMany(ActivityLog, { 
  foreignKey: 'user_id', 
  as: 'activities',
  onDelete: 'CASCADE'
});
ActivityLog.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'activity_user'
});

// User <-> AuditLog (One-to-Many)
User.hasMany(AuditLog, { 
  foreignKey: 'user_id', 
  as: 'audits',
  onDelete: 'SET NULL'
});
AuditLog.belongsTo(User, { 
  foreignKey: 'user_id',
  as: 'audit_user'
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  UserProfile,
  Record,
  Payment,
  Reminder,
  ActivityLog,
  AuditLog
};