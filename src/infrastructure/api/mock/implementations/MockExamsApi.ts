/**
 * Mock implementation of ExamsApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  ExamsApi,
  ExamsApiInterface,
  ExamsApiV1ExamsGetRequest,
  ExamsApiV1ExamsIdGetRequest,
  ExamsApiV1ExamsIdStartPostRequest,
  ExamsApiV1ExamsIdSubmitPostRequest,
} from '../../generated';
import {
  DtoExamListPagedResponse,
  DtoExamResponseWrapped,
  DtoExamStartResponseWrapped,
  DtoExamSubmitResponseWrapped,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockExamsApi extends MockApiBase implements ExamsApiInterface {
  private store: MockDataStore;
  private activeExams: Map<string, any> = new Map(); // Track active exam sessions

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1ExamsGet(
    request?: ExamsApiV1ExamsGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoExamListPagedResponse> {
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const exams = this.store.getExams();
    
    // Apply filters
    let filteredExams = exams;
    
    if (request?.certificationId) {
      filteredExams = filteredExams.filter(exam => 
        exam.certificationId === request.certificationId
      );
    }
    
    if (request?.isActive !== undefined) {
      filteredExams = filteredExams.filter(exam => 
        exam.isActive === request.isActive
      );
    }

    // Apply sorting
    filteredExams.sort((a, b) => 
      new Date(b.createdAt || '').getTime() - 
      new Date(a.createdAt || '').getTime()
    );

    // Pagination
    const start = (page - 1) * limit;
    const paginatedExams = filteredExams.slice(start, start + limit);

    const response: DtoExamListPagedResponse = {
      data: paginatedExams,
      meta: {
        total: filteredExams.length,
        page,
        limit,
        totalPages: Math.ceil(filteredExams.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ExamsIdGet(
    requestParameters: ExamsApiV1ExamsIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoExamResponseWrapped> {
    const exam = this.store.getExam(requestParameters.id);

    if (!exam) {
      return this.createMockError('Exam not found', 404);
    }

    const response: DtoExamResponseWrapped = {
      data: exam,
    };

    return this.createMockResponse(response);
  }

  public async v1ExamsIdStartPost(
    requestParameters: ExamsApiV1ExamsIdStartPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoExamStartResponseWrapped> {
    const exam = this.store.getExam(requestParameters.id);

    if (!exam) {
      return this.createMockError('Exam not found', 404);
    }

    // Generate mock questions
    const questions = this.generateMockQuestions(exam.questionCount || 10);
    
    // Create exam session
    const sessionId = `session-${this.generateId()}`;
    const examInstance = {
      sessionId,
      examId: requestParameters.id,
      startedAt: this.getCurrentTimestamp(),
      expiresAt: new Date(Date.now() + (exam.duration || 30) * 60 * 1000).toISOString(),
      questions,
      currentQuestionIndex: 0,
      answers: {},
    };

    this.activeExams.set(sessionId, examInstance);

    const response: DtoExamStartResponseWrapped = {
      data: {
        sessionId,
        examId: requestParameters.id,
        duration: exam.duration || 30,
        questionCount: questions.length,
        expiresAt: examInstance.expiresAt,
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ExamsIdSubmitPost(
    requestParameters: ExamsApiV1ExamsIdSubmitPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoExamSubmitResponseWrapped> {
    const exam = this.store.getExam(requestParameters.id);

    if (!exam) {
      return this.createMockError('Exam not found', 404);
    }

    // Calculate mock score
    const totalQuestions = exam.questionCount || 10;
    const correctAnswers = Math.floor(Math.random() * totalQuestions * 0.7) + Math.floor(totalQuestions * 0.3); // 30-100% score
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    const passed = score >= (exam.passingScore || 70);

    const response: DtoExamSubmitResponseWrapped = {
      data: {
        examId: requestParameters.id,
        score,
        passed,
        correctAnswers,
        totalQuestions,
        completedAt: this.getCurrentTimestamp(),
        certificateUrl: passed ? `/certificates/cert-${this.generateId()}.pdf` : undefined,
      },
    };

    return this.createMockResponse(response);
  }

  private generateMockQuestions(count: number): any[] {
    const questions = [];
    const questionTypes = ['multiple-choice', 'true-false', 'code-completion'];
    
    for (let i = 0; i < count; i++) {
      const type = questionTypes[Math.floor(Math.random() * questionTypes.length)];
      
      questions.push({
        id: `q-${i + 1}`,
        type,
        question: `Sample question ${i + 1} about Sui blockchain`,
        options: type === 'multiple-choice' ? [
          'Option A',
          'Option B', 
          'Option C',
          'Option D'
        ] : type === 'true-false' ? ['True', 'False'] : undefined,
        codeSnippet: type === 'code-completion' ? `module example::sample {
  public fun transfer(recipient: address, amount: u64) {
    // Complete this function
  }
}` : undefined,
        points: type === 'code-completion' ? 5 : 2,
      });
    }
    
    return questions;
  }
}