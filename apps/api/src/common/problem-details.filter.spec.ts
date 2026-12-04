import {
  ArgumentsHost,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ProblemDetailsFilter } from './problem-details.filter';

function setup(id?: string) {
  const json = vi.fn();
  const type = vi.fn().mockReturnValue({ json });
  const status = vi.fn().mockReturnValue({ type });
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ originalUrl: '/api/v1/things', id }),
    }),
  } as unknown as ArgumentsHost;
  return { host, status, type, json };
}

describe('ProblemDetailsFilter', () => {
  const filter = new ProblemDetailsFilter();

  it('maps HTTP exceptions to problem details', () => {
    const { host, status, type, json } = setup('req-1');
    filter.catch(new NotFoundException('Patient not found'), host);
    expect(status).toHaveBeenCalledWith(404);
    expect(type).toHaveBeenCalledWith('application/problem+json');
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Not found',
        status: 404,
        detail: 'Patient not found',
        instance: '/api/v1/things',
        requestId: 'req-1',
      }),
    );
  });

  it('exposes validation errors and codes', () => {
    const { host, json } = setup('req-1');
    filter.catch(
      new BadRequestException({
        code: 'validation_error',
        message: 'Request validation failed',
        errors: [{ path: 'name', message: 'Required' }],
      }),
      host,
    );
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        code: 'validation_error',
        errors: [{ path: 'name', message: 'Required' }],
      }),
    );
  });

  it('joins message arrays', () => {
    const { host, json } = setup('req-1');
    filter.catch(new ForbiddenException({ message: ['a', 'b'] }), host);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ status: 403, detail: 'a; b' }));
  });

  it('hides internal details of unexpected errors', () => {
    const { host, status, json } = setup(undefined);
    filter.catch(new Error('password=secret leaked in stack'), host);
    expect(status).toHaveBeenCalledWith(500);
    const body = json.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(body.detail).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(body.requestId).toBeUndefined();
  });
});
