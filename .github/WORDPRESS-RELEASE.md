# WordPress.org release

The workflow in this repository builds only `markdown-block-editor` and its
public workspace dependencies. It does not check out `markdown-editor-private`.
Pull requests and pushes to `main` build a distribution, regenerate JavaScript
translations from the PO files, check version consistency, and run WordPress
Plugin Check, including its readme check.

To release:

1. Commit the workflow, build inputs, and all intended PO catalogs in this
   repository. Confirm the plugin version, block version, package version,
   `Stable tag`, and readme changelog agree.
2. Push a Git tag such as `v0.1.7` pointing to that commit. The workflow must
   also exist on the repository's default branch for manual runs to appear.
3. In GitHub Actions, run **WordPress plugin checks and release** and select
   that tag in the branch/tag selector. Leave **dry run** enabled initially.
   The workflow checks the tag against the plugin version and prints the SVN
   changes without committing them.
4. Configure the `wordpress-org` GitHub Environment and its `SVN_USERNAME` and
   `SVN_PASSWORD` secrets. Enable required reviewers on the environment if
   manual approval is desired; creating the environment alone does not require
   approval. Use an SVN-specific WordPress.org password.
5. After reviewing the dry-run log and Plugin Check results, run the workflow
   again for the same tag with **dry run** disabled. This publishes to the
   WordPress.org SVN `trunk` and creates the corresponding version tag.

The deploy job uses the artifact generated and checked in the same workflow
run. Its `BUILD_DIR` replaces the contents of SVN `trunk`, so review additions
and deletions in the dry run carefully. It leaves SVN `assets` alone unless a
`.wordpress-org` directory is present in the GitHub checkout. An existing SVN
version tag cannot be reused for a new release.

The workspace currently has unapproved dependency build scripts. The install
step reports and skips them rather than running them automatically. Review the
workspace approvals when dependencies change. Plugin Check requires Docker and
may report existing plugin problems; failed checks prevent deployment.
