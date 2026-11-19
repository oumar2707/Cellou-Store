"""security hardening: email verification flag, invalidate legacy reset tokens

Revision ID: a7c3d9e1f2b4
Revises: 621be90e60aa
Create Date: 2026-11-19 10:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a7c3d9e1f2b4'
down_revision: Union[str, Sequence[str], None] = '621be90e60aa'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'users',
        sa.Column('email_verified', sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    # Les comptes existants sont considérés comme vérifiés pour ne bloquer personne.
    op.execute("UPDATE users SET email_verified = TRUE")
    # Les anciens jetons de réinitialisation étaient stockés (et renvoyés) en clair :
    # on les invalide tous.
    op.execute("UPDATE password_reset_tokens SET used = TRUE")


def downgrade() -> None:
    op.drop_column('users', 'email_verified')
