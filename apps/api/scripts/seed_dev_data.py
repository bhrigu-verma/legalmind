#!/usr/bin/env python3
"""Seed LegalMind database with test organizations and users."""

import asyncio
import uuid
import sys
import os
from datetime import datetime

# Add parent directory to Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

# Import models
from app.models.organization import Organization
from app.models.user import User
from app.core.security import hash_password
from app.config import get_settings

settings = get_settings()

# Create engine
engine = create_async_engine(settings.database_url, echo=True)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def seed_database():
    """Plant test data into the database."""
    async with AsyncSessionLocal() as session:
        print("🌱 Seeding LegalMind database...")

        # Create organizations
        orgs = [
            Organization(
                id=uuid.uuid4(),
                name="Acme Corp",
                slug="acme-corp",
                gstin="27AABCA1234H1Z0",
                pan="AABCA1234H",
                cin="U45200MH2020PTC123456",
                subscription_tier="business",
                subscription_status="active",
                default_state="Maharashtra",
                default_language="en",
            ),
            Organization(
                id=uuid.uuid4(),
                name="TechStartup India",
                slug="tech-startup-india",
                gstin="27AABCS0001H1Z0",
                pan="AABCS0001H",
                subscription_tier="growth",
                subscription_status="active",
                default_state="Karnataka",
                default_language="en",
            ),
        ]

        session.add_all(orgs)
        await session.flush()  # Get IDs

        print(f"✅ Created {len(orgs)} organizations")

        # Create users
        users = [
            User(
                id=uuid.uuid4(),
                organization_id=orgs[0].id,
                email="founder@acme.com",
                name="Bhrigu Verma",
                password_hash=hash_password("password123"),
                role="owner",
                is_active=True,
                is_email_verified=True,
                preferred_language="en",
            ),
            User(
                id=uuid.uuid4(),
                organization_id=orgs[0].id,
                email="legal@acme.com",
                name="Priya Singh",
                password_hash=hash_password("password123"),
                role="reviewer",
                is_active=True,
                is_email_verified=True,
                preferred_language="hi",
            ),
            User(
                id=uuid.uuid4(),
                organization_id=orgs[1].id,
                email="ceo@techstartup.com",
                name="Rahul Sharma",
                password_hash=hash_password("password123"),
                role="owner",
                is_active=True,
                is_email_verified=True,
                preferred_language="en",
            ),
        ]

        session.add_all(users)
        await session.flush()

        print(f"✅ Created {len(users)} users")

        # Commit
        await session.commit()

        print("\n" + "=" * 70)
        print("🎉 DATABASE SEEDED SUCCESSFULLY!")
        print("=" * 70)
        print("\n📋 TEST CREDENTIALS:\n")
        for i, user in enumerate(users, 1):
            print(f"{i}. Email: {user.email}")
            print(f"   Password: password123")
            print(f"   Role: {user.role}")
            print(f"   Organization: {orgs[0 if i <= 2 else 1].name}\n")

        print("=" * 70)
        print("🔐 IMPORTANT: Change these passwords in production!")
        print("=" * 70)


async def main():
    """Run the seed script."""
    try:
        await seed_database()
    except Exception as exc:
        print(f"❌ Error seeding database: {exc}")
        raise
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
