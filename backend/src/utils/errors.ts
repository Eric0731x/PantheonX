export class BizError extends Error {
  constructor(
    public readonly code: number,
    message: string,
    public readonly httpStatus: number = code >= 2000 ? 500 : 400,
  ) {
    super(message);
    this.name = 'BizError';
  }
}
