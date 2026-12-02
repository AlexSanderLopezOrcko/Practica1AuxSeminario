/**
 * Dependency rule of Clean Architecture, checked automatically:
 * source code dependencies can only point inwards.
 *
 *   domain  <-  application  <-  adapters  <-  infrastructure
 */
module.exports = {
  forbidden: [
    {
      name: 'domain-must-not-depend-on-outer-layers',
      comment: 'Entities and business rules cannot import use cases, adapters or infrastructure.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: '^src/(application|adapters|infrastructure)' },
    },
    {
      name: 'domain-must-not-use-external-code',
      comment: 'The domain layer cannot import Node.js modules or npm packages.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-no-pkg'] },
    },
    {
      name: 'application-must-not-depend-on-outer-layers',
      comment: 'Use cases cannot import adapters or infrastructure.',
      severity: 'error',
      from: { path: '^src/application' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'application-must-not-use-external-code',
      comment:
        'Use cases cannot import Node.js modules or npm packages (no framework, HTTP or DB).',
      severity: 'error',
      from: { path: '^src/application' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-no-pkg'] },
    },
    {
      name: 'adapters-must-not-depend-on-infrastructure',
      comment: 'Interface adapters cannot import frameworks or drivers from the outer layer.',
      severity: 'error',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular dependencies are not allowed.',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
