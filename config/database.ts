import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

// Main calendar database configuration
export const calendarDbConfig: sql.config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'CalendarDB',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

// Authentication database configuration (existing users)
export const authDbConfig: sql.config = {
  server: process.env.AUTH_DB_SERVER || 'localhost',
  database: process.env.AUTH_DB_NAME || 'UserDB',
  user: process.env.AUTH_DB_USER,
  password: process.env.AUTH_DB_PASSWORD,
  port: parseInt(process.env.AUTH_DB_PORT || '1433'),
  options: {
    encrypt: process.env.AUTH_DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.AUTH_DB_TRUST_SERVER_CERTIFICATE === 'true',
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let calendarPool: sql.ConnectionPool | null = null;
let authPool: sql.ConnectionPool | null = null;

export async function connectCalendarDB(): Promise<sql.ConnectionPool> {
  try {
    if (!calendarPool) {
      calendarPool = await sql.connect(calendarDbConfig);
      console.log('✅ Connected to Calendar Database');
    }
    return calendarPool;
  } catch (error) {
    console.error('❌ Calendar Database connection failed:', error);
    throw error;
  }
}

export async function connectAuthDB(): Promise<sql.ConnectionPool> {
  try {
    if (!authPool) {
      authPool = await sql.connect(authDbConfig);
      console.log('✅ Connected to Auth Database');
    }
    return authPool;
  } catch (error) {
    console.error('❌ Auth Database connection failed:', error);
    throw error;
  }
}

export async function closeConnections(): Promise<void> {
  try {
    if (calendarPool) {
      await calendarPool.close();
      calendarPool = null;
    }
    if (authPool) {
      await authPool.close();
      authPool = null;
    }
    console.log('✅ Database connections closed');
  } catch (error) {
    console.error('❌ Error closing connections:', error);
    throw error;
  }
}