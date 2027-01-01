import { array, number, object, string } from 'yup';

// Also used by the application form, which edits the same profile field
export const linkedInSchema = string()
  .url('Must be a valid URL')
  .matches(/linkedin.com\/in\/\w+/, {
    message: 'Must be a valid LinkedIn URL',
    excludeEmptyString: true,
  });

const getValidationSchema = (isCreate: boolean) => {
  const password = isCreate
    ? string().min(6, 'Must be at least 6 characters').required('Required')
    : string().when('newPassword', {
      is: (pass: string) => pass,
      then: (schema) => schema.required('Required to change password'),
      otherwise: (schema) => schema,
    });

  return object().shape({
    firstName: string().required('Required'),
    lastName: string().required('Required'),
    email: string().required('Required').email('Must be a valid email'),
    password,
    newPassword: string().min(6, 'Must be at least 6 characters'),
    pronoun: array().of(string()),
    gender: string().required('Required'),
    dietaryRestrictions: array().of(string()),
    phoneNumber: string().test(
      'validPhone',
      'Must be a valid phone number',
      (value) => {
        if (!value) return false;
        const parsedValue = value?.replace(/\D/g, '');
        if (!parsedValue) return false;
        return parsedValue.length > 10 && parsedValue.length < 14;
      }
    ),
    linkedIn: linkedInSchema,
    age: number()
      .required('Required')
      .min(0, 'Age must be a positive number') // Minimum age
      .max(100, 'Age must be less than or equal to 100'), // Maximum age
  });
};

export default getValidationSchema;
