build-SummaryFn:
	mkdir -p $(ARTIFACTS_DIR)
	cp app.py $(ARTIFACTS_DIR)/

	# Download kiro-cli Linux x86_64 binary
	@echo "Downloading kiro-cli binary..."
	curl -fsSL "https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-x86_64-linux.zip" \
	     -o /tmp/kirocli-linux.zip
	cd /tmp && unzip -o kirocli-linux.zip -d kirocli-extracted

	# Find and copy the binary
	@if find /tmp/kirocli-extracted -name "kiro-cli" -type f 2>/dev/null | head -1 | grep -q .; then \
	    find /tmp/kirocli-extracted -name "kiro-cli" -type f | head -1 | xargs -I{} cp {} $(ARTIFACTS_DIR)/kiro-cli; \
	elif find /tmp/kirocli-extracted -name "kirocli" -type f 2>/dev/null | head -1 | grep -q .; then \
	    find /tmp/kirocli-extracted -name "kirocli" -type f | head -1 | xargs -I{} cp {} $(ARTIFACTS_DIR)/kiro-cli; \
	else \
	    echo "WARNING: kiro-cli binary not found in zip — will fall back to Groq"; \
	fi

	@if [ -f "$(ARTIFACTS_DIR)/kiro-cli" ]; then \
	    chmod +x $(ARTIFACTS_DIR)/kiro-cli; \
	    echo "kiro-cli packaged successfully"; \
	fi

	# Cleanup
	rm -rf /tmp/kirocli-linux.zip /tmp/kirocli-extracted
