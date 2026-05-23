import express from 'express';
import cors from 'cors';
import multer from 'multer';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Enable BigInt JSON serialization
BigInt.prototype.toJSON = function () {
  return this.toString();
};

const app = express();
const port = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Multer setup (store file in memory buffer)
const upload = multer({ storage: multer.memoryStorage() });

// S3 Client Setup
const endpoint = process.env.MINIO_ENDPOINT || process.env.VITE_MINIO_ENDPOINT || 'localhost';
const portStr = process.env.MINIO_PORT || '9000';
const useSSL = process.env.MINIO_USE_SSL === 'true' || process.env.VITE_MINIO_USE_SSL === 'true';
const protocol = useSSL ? 'https://' : 'http://';

// Construct the full endpoint. If the endpoint is localhost, append the port.
let fullEndpoint = endpoint;
if (!endpoint.startsWith('http')) {
  fullEndpoint = `${protocol}${endpoint}${endpoint === 'localhost' || endpoint === '127.0.0.1' ? `:${portStr}` : ''}`;
}

const s3Client = new S3Client({
  endpoint: fullEndpoint,
  region: 'us-east-1', // MinIO default
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || process.env.VITE_MINIO_ACCESS_KEY || 'minioadmin',
    secretAccessKey: process.env.MINIO_SECRET_KEY || process.env.VITE_MINIO_SECRET_KEY || 'minioadmin',
  },
  forcePathStyle: true, // Required for MinIO
});

const BUCKET_NAME = process.env.MINIO_BUCKET || process.env.VITE_MINIO_BUCKET || 'uploads';

// Initialize bucket if it doesn't exist
const ensureBucketExists = async () => {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
  } catch (error) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
      try {
        await s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
        console.log(`Bucket ${BUCKET_NAME} created successfully.`);
      } catch (createError) {
        console.error('Error creating bucket:', createError);
      }
    } else {
      console.error('Error checking bucket:', error);
    }
  }
};

// Initialize bucket on startup
ensureBucketExists();

// Routes
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { prefix = '' } = req.body;
    const file = req.file;

    const fileExt = file.originalname.split('.').pop() || '';
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const objectName = `${prefix}${uniqueName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: objectName,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await s3Client.send(command);

    res.json({ path: objectName });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file', details: error.message });
  }
});

app.get('/api/file-url', async (req, res) => {
  try {
    const { objectName } = req.query;
    if (!objectName) {
      return res.status(400).json({ error: 'objectName is required' });
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: objectName,
    });

    // URL expires in 1 hour
    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    res.json({ url });
  } catch (error) {
    console.error('Generate URL error:', error);
    res.status(500).json({ error: 'Failed to generate file URL', details: error.message });
  }
});

app.delete('/api/file', async (req, res) => {
  try {
    const { objectName } = req.body;
    if (!objectName) {
      return res.status(400).json({ error: 'objectName is required' });
    }

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: objectName,
    });

    await s3Client.send(command);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete file', details: error.message });
  }
});

// ====================
// HR EMPLOYEES API
// ====================

app.get('/api/hr/employees', async (req, res) => {
  try {
    const { search, status } = req.query;
    const where = {};
    
    if (status) {
      where.status_kerja = status;
    }
    
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { role: { contains: search, mode: 'insensitive' } },
        { skill: { contains: search, mode: 'insensitive' } },
      ];
    }

    const employees = await prisma.employee.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
    res.json(employees);
  } catch (error) {
    console.error('Fetch employees error:', error);
    res.status(500).json({ error: 'Gagal memuat data karyawan', details: error.message });
  }
});

app.post('/api/hr/employees', async (req, res) => {
  try {
    const { nama, email, role, skill, nomor_hp, foto_profil, status_kerja } = req.body;
    if (!nama || !email) {
      return res.status(400).json({ error: 'Nama dan email wajib diisi' });
    }

    // Check unique email
    const existing = await prisma.employee.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email sudah terdaftar oleh karyawan lain' });
    }

    const employee = await prisma.employee.create({
      data: {
        nama,
        email,
        role,
        skill: skill || '',
        nomor_hp: nomor_hp || '',
        foto_profil: foto_profil || null,
        status_kerja: status_kerja || 'Available',
      },
    });
    res.status(201).json(employee);
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ error: 'Gagal menambahkan karyawan', details: error.message });
  }
});

app.put('/api/hr/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, email, role, skill, nomor_hp, foto_profil, status_kerja } = req.body;

    if (!nama || !email) {
      return res.status(400).json({ error: 'Nama dan email wajib diisi' });
    }

    // Check unique email excluding current employee
    const existing = await prisma.employee.findFirst({
      where: {
        email,
        id: { not: id },
      },
    });
    if (existing) {
      return res.status(400).json({ error: 'Email sudah terdaftar oleh karyawan lain' });
    }

    const employee = await prisma.employee.update({
      where: { id },
      data: {
        nama,
        email,
        role,
        skill,
        nomor_hp,
        foto_profil,
        status_kerja,
      },
    });
    res.json(employee);
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ error: 'Gagal memperbarui karyawan', details: error.message });
  }
});

app.delete('/api/hr/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.employee.delete({ where: { id } });
    res.json({ success: true, message: 'Karyawan berhasil dihapus' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: 'Gagal menghapus karyawan', details: error.message });
  }
});

// ====================
// ORDERS LIST API
// ====================

app.get('/api/hr/orders', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { id: 'asc' },
    });
    res.json(orders);
  } catch (error) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ error: 'Gagal memuat list order', details: error.message });
  }
});

// ====================
// TASK ASSIGNMENT API
// ====================

app.get('/api/hr/tasks', async (req, res) => {
  try {
    const tasks = await prisma.taskAssignment.findMany({
      include: {
        employee: true,
        order: true,
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(tasks);
  } catch (error) {
    console.error('Fetch tasks error:', error);
    res.status(500).json({ error: 'Gagal memuat daftar tugas', details: error.message });
  }
});

app.post('/api/hr/tasks', async (req, res) => {
  try {
    const { employeeId, orderId, taskName } = req.body;
    if (!employeeId || !orderId || !taskName) {
      return res.status(400).json({ error: 'Employee, Order, dan Nama Tugas wajib diisi' });
    }

    const task = await prisma.$transaction(async (tx) => {
      // Create assignment
      const t = await tx.taskAssignment.create({
        data: {
          employeeId,
          orderId: BigInt(orderId),
          taskName,
          status: 'Pending',
        },
        include: {
          employee: true,
          order: true,
        },
      });

      // Update employee status to Busy if they are currently Available
      const employee = await tx.employee.findUnique({ where: { id: employeeId } });
      if (employee && employee.status_kerja === 'Available') {
        await tx.employee.update({
          where: { id: employeeId },
          data: { status_kerja: 'Busy' },
        });
      }
      return t;
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Gagal menugaskan karyawan', details: error.message });
  }
});

app.put('/api/hr/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Pending, On Progress, Revision, Completed

    if (!status) {
      return res.status(400).json({ error: 'Status tugas wajib diisi' });
    }

    const task = await prisma.$transaction(async (tx) => {
      const updatedTask = await tx.taskAssignment.update({
        where: { id },
        data: { status },
        include: { employee: true },
      });

      if (status === 'Completed') {
        // Check if employee has any other ongoing/active tasks
        const ongoingCount = await tx.taskAssignment.count({
          where: {
            employeeId: updatedTask.employeeId,
            status: { not: 'Completed' },
          },
        });
        // If no ongoing tasks, set back to Available (unless they are On Leave)
        if (ongoingCount === 0 && updatedTask.employee.status_kerja !== 'On Leave') {
          await tx.employee.update({
            where: { id: updatedTask.employeeId },
            data: { status_kerja: 'Available' },
          });
        }
      } else {
        // Set employee back to Busy if task status is moved back to pending/on progress/revision
        if (updatedTask.employee.status_kerja === 'Available') {
          await tx.employee.update({
            where: { id: updatedTask.employeeId },
            data: { status_kerja: 'Busy' },
          });
        }
      }
      return updatedTask;
    });

    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Gagal memperbarui status tugas', details: error.message });
  }
});

app.delete('/api/hr/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.$transaction(async (tx) => {
      const existing = await tx.taskAssignment.findUnique({ where: { id } });
      if (!existing) return;

      await tx.taskAssignment.delete({ where: { id } });

      // Check remaining ongoing tasks
      const ongoingCount = await tx.taskAssignment.count({
        where: {
          employeeId: existing.employeeId,
          status: { not: 'Completed' },
        },
      });

      const employee = await tx.employee.findUnique({ where: { id: existing.employeeId } });
      if (ongoingCount === 0 && employee && employee.status_kerja === 'Busy') {
        await tx.employee.update({
          where: { id: existing.employeeId },
          data: { status_kerja: 'Available' },
        });
      }
    });

    res.json({ success: true, message: 'Tugas berhasil dihapus' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Gagal menghapus tugas', details: error.message });
  }
});

// ====================
// WORKLOAD STATS API
// ====================

app.get('/api/hr/workload', async (req, res) => {
  try {
    // 1. Group employees by status_kerja
    const employees = await prisma.employee.findMany({
      include: {
        taskAssignments: true,
      },
    });

    const statusCounts = {
      Available: 0,
      Busy: 0,
      'On Leave': 0,
    };

    employees.forEach(e => {
      if (statusCounts[e.status_kerja] !== undefined) {
        statusCounts[e.status_kerja]++;
      } else {
        statusCounts['Available']++; // fallback
      }
    });

    // 2. Individual workload: employee name & active task count
    const employeeWorkload = employees.map(e => {
      const activeTasks = e.taskAssignments.filter(t => t.status !== 'Completed').length;
      const completedTasks = e.taskAssignments.filter(t => t.status === 'Completed').length;
      return {
        name: e.nama,
        role: e.role,
        status: e.status_kerja,
        activeTasks,
        completedTasks,
        totalTasks: e.taskAssignments.length,
      };
    });

    // 3. Task status distribution
    const tasks = await prisma.taskAssignment.findMany();
    const taskStatusCounts = {
      Pending: 0,
      'On Progress': 0,
      Revision: 0,
      Completed: 0,
    };

    tasks.forEach(t => {
      if (taskStatusCounts[t.status] !== undefined) {
        taskStatusCounts[t.status]++;
      }
    });

    res.json({
      statusCounts,
      employeeWorkload,
      taskStatusCounts,
    });
  } catch (error) {
    console.error('Workload stats error:', error);
    res.status(500).json({ error: 'Gagal memuat statistik beban kerja', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend API running on http://localhost:${port}`);
});
