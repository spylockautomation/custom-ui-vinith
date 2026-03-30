import logging
import voluptuous as vol
from homeassistant.core import HomeAssistant
from homeassistant.components import websocket_api
from homeassistant.helpers.storage import Store

_LOGGER = logging.getLogger(__name__)

DOMAIN = "nc_platform"
STORAGE_KEY = "nc_platform_data"
STORAGE_VERSION = 1

# Validation for the save command
SAVE_SCHEMA = websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend({
    vol.Required("type"): "nc_platform/save",
    vol.Required("data"): list, 
})

async def async_setup(hass: HomeAssistant, config):
    """Set up the NC Platform component."""
    
    # Initialize the Storage Helper
    store = Store(hass, STORAGE_VERSION, STORAGE_KEY)

    # Handler: Load Data from Disk
    @websocket_api.async_response
    async def websocket_get_config(hass, connection, msg):
        data = await store.async_load()
        if data is None:
            data = [] 
        connection.send_result(msg["id"], data)

    # Handler: Save Data to Disk
    @websocket_api.async_response
    async def websocket_save_config(hass, connection, msg):
        data = msg["data"]
        await store.async_save(data)
        connection.send_result(msg["id"], {"success": True})

    # Register the commands (THIS IS THE FIXED PART)
    websocket_api.async_register_command(
        hass, 
        "nc_platform/get", 
        websocket_get_config, 
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend({vol.Required("type"): "nc_platform/get"})
    )

    websocket_api.async_register_command(
        hass, 
        "nc_platform/save", 
        websocket_save_config, 
        SAVE_SCHEMA
    )

    return True