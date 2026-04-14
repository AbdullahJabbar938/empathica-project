// src/__tests__/integration/api/reflections.test.ts
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../../api/src/server';
import { User } from '../../../api/src/models/User';
import { Reflection } from '../../../api/src/models/Reflection';
import jwt from 'jsonwebtoken';

describe('Reflections API Integration Tests', () => {
  let authToken: string;
  let testUser: any;
  let testReflection: any;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/empathica_test');
  });

  beforeEach(async () => {
    // Clean up database
    await User.deleteMany({});
    await Reflection.deleteMany({});

    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'Test123!@#',
    });

    // Generate JWT token
    authToken = jwt.sign(
      { id: testUser._id },
      process.env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );

    // Create test reflection
    testReflection = await Reflection.create({
      userId: testUser._id,
      text: 'Test reflection content',
      emotionLabel: 'joy',
      emotionScore: 0.85,
      tags: ['test', 'integration'],
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/reflections', () => {
    test('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/reflections');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Authentication required');
    });

    test('should return user reflections with authentication', async () => {
      const response = await request(app)
        .get('/api/reflections')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should filter reflections by emotion', async () => {
      const response = await request(app)
        .get('/api/reflections?emotion=joy')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.every((r: any) => r.emotionLabel === 'joy')).toBe(true);
    });

    test('should paginate reflections correctly', async () => {
      // Create multiple reflections
      for (let i = 0; i < 15; i++) {
        await Reflection.create({
          userId: testUser._id,
          text: `Reflection ${i}`,
          emotionLabel: 'joy',
          emotionScore: 0.8,
        });
      }

      const response = await request(app)
        .get('/api/reflections?page=1&limit=10')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(10);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.totalPages).toBe(2);
    });
  });

  describe('POST /api/reflections', () => {
    test('should create a new reflection', async () => {
      const newReflection = {
        text: 'New test reflection for integration testing',
        emotionLabel: 'sadness',
        emotionScore: 0.65,
        tags: ['testing', 'integration'],
      };

      const response = await request(app)
        .post('/api/reflections')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newReflection);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.text).toBe(newReflection.text);
      expect(response.body.data.emotionLabel).toBe(newReflection.emotionLabel);
    });

    test('should validate reflection text length', async () => {
      const invalidReflection = {
        text: 'Short', // Less than 10 characters
        emotionLabel: 'joy',
      };

      const response = await request(app)
        .post('/api/reflections')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidReflection);
      
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    test('should prevent XSS attacks in reflection text', async () => {
      const maliciousReflection = {
        text: '<script>alert("xss")</script>Malicious content',
        emotionLabel: 'anger',
      };

      const response = await request(app)
        .post('/api/reflections')
        .set('Authorization', `Bearer ${authToken}`)
        .send(maliciousReflection);
      
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Potential XSS');
    });
  });

  describe('PUT /api/reflections/:id', () => {
    test('should update existing reflection', async () => {
      const updateData = {
        text: 'Updated reflection content',
        emotionLabel: 'love',
        emotionScore: 0.95,
      };

      const response = await request(app)
        .put(`/api/reflections/${testReflection._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);
      
      expect(response.status).toBe(200);
      expect(response.body.data.text).toBe(updateData.text);
      expect(response.body.data.emotionLabel).toBe(updateData.emotionLabel);
    });

    test('should prevent updating other users reflections', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'Other123!@#',
      });

      const otherReflection = await Reflection.create({
        userId: otherUser._id,
        text: 'Other user reflection',
        emotionLabel: 'joy',
        emotionScore: 0.8,
      });

      const response = await request(app)
        .put(`/api/reflections/${otherReflection._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ text: 'Attempted update' });
      
      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Not authorized to update this reflection');
    });
  });

  describe('DELETE /api/reflections/:id', () => {
    test('should delete reflection', async () => {
      const response = await request(app)
        .delete(`/api/reflections/${testReflection._id}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Reflection deleted successfully');
    });

    test('should enforce GDPR data retention policies', async () => {
      // Create old reflection
      const oldDate = new Date();
      oldDate.setFullYear(oldDate.getFullYear() - 2); // 2 years ago
      
      const oldReflection = await Reflection.create({
        userId: testUser._id,
        text: 'Old reflection',
        emotionLabel: 'joy',
        emotionScore: 0.8,
        createdAt: oldDate,
      });

      const response = await request(app)
        .delete(`/api/reflections/${oldReflection._id}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      
      // Verify deletion
      const deletedReflection = await Reflection.findById(oldReflection._id);
      expect(deletedReflection).toBeNull();
    });
  });

  describe('GET /api/reflections/stats', () => {
    test('should return reflection statistics', async () => {
      // Create reflections with different emotions
      const emotions = ['joy', 'sadness', 'anger', 'fear', 'surprise'];
      for (const emotion of emotions) {
        await Reflection.create({
          userId: testUser._id,
          text: `${emotion} reflection`,
          emotionLabel: emotion,
          emotionScore: 0.7,
        });
      }

      const response = await request(app)
        .get('/api/reflections/stats')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.totalReflections).toBe(6); // 5 new + 1 existing
      expect(response.body.data.emotionDistribution).toBeDefined();
      expect(response.body.data.consistencyScore).toBeDefined();
      expect(response.body.data.averageScore).toBeDefined();
    });

    test('should calculate streak correctly', async () => {
      // Create consecutive daily reflections
      const today = new Date();
      for (let i = 0; i < 5; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        await Reflection.create({
          userId: testUser._id,
          text: `Reflection day ${i}`,
          emotionLabel: 'joy',
          emotionScore: 0.8,
          createdAt: date,
        });
      }

      const response = await request(app)
        .get('/api/reflections/stats')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.currentStreak).toBe(5);
    });
  });
});