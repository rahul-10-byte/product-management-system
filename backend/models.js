import { Sequelize, DataTypes, Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

export let sequelize;
export let User;
export let Category;
export let Product;
export { Op };

export async function initDb() {
  const dialect = process.env.DB_DIALECT || 'mysql';
  sequelize = new Sequelize(
    process.env.DB_NAME || 'product_management_system',
    process.env.DB_USER || 'pms_user',
    process.env.DB_PASSWORD || 'pms_password_2024',
    {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || (dialect === 'mysql' ? 3306 : 5432)),
      dialect,
      logging: false
    }
  );

  User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false }
  }, { tableName: 'users', timestamps: true });

  Category = sequelize.define('Category', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    uniqueId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, unique: true },
    name: { type: DataTypes.STRING(255), allowNull: false, unique: true }
  }, { tableName: 'categories', timestamps: true });

  Product = sequelize.define('Product', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    uniqueId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, unique: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    image: { type: DataTypes.STRING(2048), allowNull: true },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false }
  }, { tableName: 'products', timestamps: true });

  Category.hasMany(Product, { foreignKey: { name: 'categoryId', allowNull: false }, onDelete: 'RESTRICT' });
  Product.belongsTo(Category, { foreignKey: { name: 'categoryId', allowNull: false } });

  User.beforeCreate(async (user) => {
    if (!user.passwordHash) return;
    const saltRounds = 10;
    user.passwordHash = await bcrypt.hash(user.passwordHash, saltRounds);
  });

  User.beforeUpdate(async (user) => {
    if (user.changed('passwordHash') && user.passwordHash && !user.passwordHash.startsWith('$2b$')) {
      const saltRounds = 10;
      user.passwordHash = await bcrypt.hash(user.passwordHash, saltRounds);
    }
  });

  await sequelize.authenticate();
}



