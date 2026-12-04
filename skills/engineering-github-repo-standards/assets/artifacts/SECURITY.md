# Security Policy

## Supported Versions

Security fixes are applied to the latest release.

## Reporting a Vulnerability

**Do not open a public issue for a security vulnerability.**

<!-- only:public -->
- **Private report (preferred):** [Report a vulnerability](https://github.com/REPLACE_WITH_ORG/REPLACE_WITH_REPO/security/advisories/new)
<!-- end:only -->
- **Email:** REPLACE_WITH_SECURITY_EMAIL

### What to include

- Description of the vulnerability and the affected component
- Steps to reproduce
- Potential impact
- Suggested remediation, if known

### Response timeline

- **Acknowledgement:** within 48 hours
- **Initial assessment:** within 5 business days
- **Resolution target:** within 90 days for critical issues

## Security Controls

- Dependabot alerts and automated security updates
<!-- only:secret-scanning -->
- Secret scanning with push protection
<!-- end:only -->
<!-- only:code-scanning -->
- CodeQL code scanning on every pull request
<!-- end:only -->
<!-- only:regulated -->
- Signed commits on protected branches
- NYDFS Cybersecurity Regulation (23 NYCRR 500) requirements
<!-- end:only -->
