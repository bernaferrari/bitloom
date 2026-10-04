After making changes, run `pnpm lint` and fix all errors.

`@shadcn/lint` runs through Oxlint. All of its rules are enabled in `.oxlintrc.json`. `cs-*` and `probe-*` are allowed on `no-unknown-classes` because those classes are defined in project CSS, not by Tailwind. Rule list: https://github.com/shadcn-ui/lint#rules. Configuration examples: https://github.com/shadcn-ui/lint/blob/main/docs/design-systems.md.
