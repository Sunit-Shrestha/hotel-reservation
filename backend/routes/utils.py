from datetime import date, datetime
from decimal import Decimal


def to_json_value(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return value


def model_to_dict(model, fields):
    return {field: to_json_value(getattr(model, field)) for field in fields}
