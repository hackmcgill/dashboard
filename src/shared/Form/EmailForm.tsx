import {
  ErrorMessage,
  FastField,
  Formik,
  FormikProps,
  FormikValues,
} from 'formik';
import * as React from 'react';
import { object, string } from 'yup';

import { EMAIL_LABEL } from '../../config';
import { Form, SubmitBtn } from '.';
import { Error as ErrorComponent, Input } from './FormikElements';

interface IEmailFormProps {
  onSubmit: (email: string) => void;
  submitLabel: string;
}

export const EmailForm: React.FunctionComponent<IEmailFormProps> = (
  props: IEmailFormProps
) => {
  return (
    <Formik
      initialValues={{ email: '' }}
      onSubmit={handleSubmitFactory(props)}
      validationSchema={getValidationSchema()}
    >
      {(fp: FormikProps<any>) => renderFormik(fp, props.submitLabel)}
    </Formik>
  );
};

function handleSubmitFactory({
  onSubmit,
}: IEmailFormProps): (
  values: FormikValues,
  { setSubmitting }: FormikProps<any>
) => Promise<void> {
  return async (values, { setSubmitting }: FormikProps<any>) => {
    await onSubmit(values.email);
    setSubmitting(false);
  };
}

function renderFormik(fp: FormikProps<any>, submitLabel: string) {
  return (
    <Form onSubmit={fp.handleSubmit}>
      <FastField
        name={'email'}
        label={EMAIL_LABEL}
        value={fp.values.email}
        component={Input}
        required={true}
      />
      <ErrorMessage component={ErrorComponent} name="email" />
      <SubmitBtn isLoading={fp.isSubmitting} disabled={fp.isSubmitting}>
        {submitLabel}
      </SubmitBtn>
    </Form>
  );
}

function getValidationSchema() {
  return object().shape({
    email: string().required('Required').email('Must be a valid email'),
  });
}

export default EmailForm;
