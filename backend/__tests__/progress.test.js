const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const helmet = require('helmet');
const progressRoutes = require('../routes/progressRoutes');
const errorHandler = require('../middleware/errorHandler');

// Create a mock express app to test the routes in isolation
const app = express();
app.use(express.json());
app.use(helmet());
app.use('/api/progress', progressRoutes);
app.use(errorHandler);

// Mock the progressService layer to isolate route & middleware behavior
jest.mock('../services/progressService', () => ({
  getProgress: jest.fn(),
  updateProgress: jest.fn(),
  saveWatchPosition: jest.fn(),
  resetProgress: jest.fn(),
}));

const progressService = require('../services/progressService');

describe('🎓 Progress Routes Integration Tests (Supertest)', () => {
  const userId = 'demo-user-001';
  const courseId = '6a0feab194faac697828f2c9';
  const moduleId = '6a0feab194faac697828f2c0';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/progress/:userId/:courseId', () => {
    it('should return 200 and populate course progress on successful fetch', async () => {
      const mockProgress = {
        userId,
        courseId,
        completedModules: [
          { moduleId, completedAt: new Date().toISOString(), watchedSeconds: 120 }
        ],
      };
      progressService.getProgress.mockResolvedValue(mockProgress);

      const res = await request(app)
        .get(`/api/progress/${userId}/${courseId}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.userId).toBe(userId);
      expect(res.body.data.completedModules.length).toBe(1);
    });

    it('should trigger the validation middleware and return 400 on invalid courseId', async () => {
      const res = await request(app)
        .get(`/api/progress/${userId}/invalid-object-id`)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid or missing courseId');
    });
  });

  describe('PUT /api/progress/:userId/:moduleId', () => {
    it('should successfully update progress and return 200', async () => {
      const mockProgress = {
        userId,
        courseId,
        completedModules: [
          { moduleId, completedAt: new Date().toISOString(), watchedSeconds: 240 }
        ]
      };
      progressService.updateProgress.mockResolvedValue(mockProgress);

      const res = await request(app)
        .put(`/api/progress/${userId}/${moduleId}`)
        .send({ completed: true, courseId })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(progressService.updateProgress).toHaveBeenCalledWith(
        userId,
        moduleId,
        expect.objectContaining({ completed: true, courseId })
      );
    });

    it('should return 400 when completion state is not a boolean', async () => {
      const res = await request(app)
        .put(`/api/progress/${userId}/${moduleId}`)
        .send({ completed: "not-a-boolean", courseId })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/progress/:userId/:courseId', () => {
    it('should successfully trigger progress deletion and return empty payload', async () => {
      const mockResponse = { userId, courseId, completedModules: [] };
      progressService.resetProgress.mockResolvedValue(mockResponse);

      const res = await request(app)
        .delete(`/api/progress/${userId}/${courseId}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Progress reset successfully');
      expect(res.body.data.completedModules.length).toBe(0);
    });
  });
});
