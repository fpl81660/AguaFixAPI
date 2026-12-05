import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "AguaFix API"', () => {
      assert.equal(appController.getHello(), 'AguaFix API video');
    });
  });
});
