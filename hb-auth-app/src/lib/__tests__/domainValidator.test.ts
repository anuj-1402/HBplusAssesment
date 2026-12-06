import { DOMAIN_ERROR_MESSAGE } from '../../constants/auth';
import { isAllowedDomain } from '../domainValidator';

describe('isAllowedDomain', () => {
  it('allows valid @hbplus.fit emails regardless of case or whitespace', () => {
    expect(isAllowedDomain('example@hbplus.fit')).toBe(true);
    expect(isAllowedDomain('  User.Name@HBPLUS.FIT  ')).toBe(true);
  });

  it('rejects non-domain emails such as gmail.com', () => {
    expect(isAllowedDomain('example@gmail.com')).toBe(false);
    expect(isAllowedDomain('user@outlook.com')).toBe(false);
  });

  it('rejects subdomain or lookalike spoofing attempts', () => {
    expect(isAllowedDomain('user@sub.hbplus.fit')).toBe(false);
    expect(isAllowedDomain('user@hbplus.fit.evil.com')).toBe(false);
    expect(isAllowedDomain('user@not-hbplus.fit')).toBe(false);
  });

  it('rejects empty, malformed, or nullish emails', () => {
    expect(isAllowedDomain('')).toBe(false);
    expect(isAllowedDomain(null)).toBe(false);
    expect(isAllowedDomain(undefined)).toBe(false);
    expect(isAllowedDomain('@hbplus.fit')).toBe(false);
    expect(isAllowedDomain('a@b@hbplus.fit')).toBe(false);
  });

  it('exposes the exact required restriction error message', () => {
    expect(DOMAIN_ERROR_MESSAGE).toBe(
      'Access restricted. Please login using your official domain email.'
    );
  });
});
