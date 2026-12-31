.PHONY: app dmg orchard-engine lint test clean

app:
	@$(MAKE) -C app app

dmg:
	@$(MAKE) -C app dmg

orchard-engine:
	@$(MAKE) -C engine orchard-engine

lint:
	@scripts/comment-guard.sh worktree
	@python3 scripts/doc-lint.py
	@python3 scripts/repo-lint.py
	@python3 -m unittest engine/gguf-tools/tests/test_block_hashes.py
	@scripts/log-text-guard.sh
	@scripts/layer-guard.sh check

test:
	@$(MAKE) -C app test

clean:
	@$(MAKE) -C engine clean
	@$(MAKE) -C app clean
