# Configuration and service definitions

Read this when writing Ansible playbooks and roles, Salt states and modules, nginx configuration, systemd units, or similar infrastructure configuration.

## Configuration files

- Open a config file with a banner naming its purpose and load order.
- Group keys under `##` sections with a short comment above each key that needs one.
- Show defaults as commented-out keys and keep active overrides below the comment block.
- Keep configuration keys `lower_snake_case`.

## Ansible

- Start playbooks with `---`, then name, hosts, vars, and roles.
- Give each task one action, a `name`, and its `notify`, `when`, or loop directly below the module block.
- Group tasks by feature and use fully qualified module names.
- Quote file modes.
- Put role defaults in `defaults/main.yml` with one comment per key, and distro values in `vars/<Distro>.yml`.
- Use handlers with a descriptive `listen` name and a service module.
- Use sentence case for task and handler names.

## Salt

- Build defaults in `defaults.sls` from `salt.grains.filter_by` merged with `salt.pillar.get`.
- Import `conf` with context in `init.sls`.
- Use managed paths and service names as state IDs, and order states with `require`, `watch_in`, and `listen_in`.
- Write execution modules as plain functions with a docstring, a doctest example, and a dict return.

## nginx

- Write top-level directives plus `events`, `http`, `server`, and `location` blocks.
- Banner each section and write one directive per line.

## systemd

- Write `[Unit]`, `[Service]`, and `[Install]` sections.
- Put Description and After in the unit, Type and ExecStart in the service, and WantedBy in the install section.
