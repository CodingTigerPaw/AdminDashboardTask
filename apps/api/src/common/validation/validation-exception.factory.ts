import { BadRequestException, ValidationError } from '@nestjs/common';

type StructuredValidationFieldError = {
  field: string;
  message: string;
};

export function validationExceptionFactory(errors: ValidationError[]) {
  // The frontend maps backend validation errors directly to form fields, so the
  // API returns a stable field/message array instead of Nest's nested structure.
  return new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: 'Validation failed',
    fields: flattenValidationErrors(errors),
  });
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): StructuredValidationFieldError[] {
  return errors.flatMap((error) => {
    // Nested DTO fields are flattened to paths like
    // "tablePreferences.visibleColumns" to match react-hook-form field names.
    const fieldPath = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    const ownErrors = Object.values(error.constraints ?? {}).map((message) => ({
      field: fieldPath,
      message,
    }));

    const childErrors = flattenValidationErrors(
      error.children ?? [],
      fieldPath,
    );

    return [...ownErrors, ...childErrors];
  });
}
