include .env
export $(shell sed 's/=.*//' .env)

.PHONY: db wait-db wait-nest ngrok open-browser stop kill-port

db:
	docker compose -f $(DOCKER_COMPOSE_FILE) up --build -d

wait-db:
	@echo "⏳ Attente que PostgreSQL soit prêt..."
	@until nc -z localhost 5438; do sleep 1; done
	@echo "✅ DB PostgreSQL est prête"

wait-nest:
	@echo "⏳ Attente que NestJS écoute sur le port 3000..."
	@until nc -z localhost 3000; do sleep 1; done
	@echo "✅ NestJS écoute sur le port 3000"

ngrok:
	@if ! nc -z localhost 3000; then \
		echo "❌ Port 3000 non disponible, NestJS ne tourne pas."; \
	else \
		if pgrep ngrok > /dev/null; then \
			echo "⚠️  Ngrok déjà lancé. Rien à faire."; \
		else \
			echo "🌐 Lancement de Ngrok sur https://$(NGROK_URL)..." && \
			ngrok http 3000 --url=$(NGROK_URL) & \
			echo "✅ Ngrok lancé."; \
		fi \
	fi

stop:
	-docker compose -f $(DOCKER_COMPOSE_FILE) down
	-pkill -f "npm run start:dev" || true
	-pkill ngrok || true

kill-port:
	-fuser -k 3000/tcp || true
