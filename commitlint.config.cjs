module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      1,
      'always',
      [
        'api',
        'web',
        'db',
        'shared',
        'worker',
        'agent',
        'infra',
        'ci',
        'docs',
        'deps',
        'e2e',
        'repo',
        'sprint',
      ],
    ],
    'subject-case': [0],
    'body-max-line-length': [0],
  },
};
